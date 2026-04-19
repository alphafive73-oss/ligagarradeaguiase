const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = path.join(__dirname, 'academia.sqlite');

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Configurações
const CONFIG = {
    validTables: ['filiais', 'alunos', 'instrutores', 'mensalidades', 'despesas', 'eventos', 'turmas', 'presencas', 'users'],
    tableJsonFields: {
        filiais: ['modalidades'],
        instrutores: ['filiais'],
        turmas: ['dias', 'inscritos'],
        eventos: ['participantes']
    }
};

let dbConnection;

// ==================== DATABASE ====================
const DB = {
    async init() {
        try {
            console.log('[DB] Iniciando banco de dados...');
            const sqlJsDist = path.dirname(require.resolve('sql.js'));
            const SQL = await initSqlJs({ locateFile: file => path.join(sqlJsDist, file) });
            
            if (fs.existsSync(DB_PATH)) {
                console.log('[DB] Carregando banco existente...');
                const filebuffer = fs.readFileSync(DB_PATH);
                dbConnection = new SQL.Database(filebuffer);
            } else {
                console.log('[DB] Criando novo banco...');
                dbConnection = new SQL.Database();
            }
            
            this.createTables();
            await this.seedAdmin();
            this.save();
            console.log('[DB] ✓ Conectado com sucesso');
            return true;
        } catch (error) {
            console.error('[DB] ✗ Erro na inicialização:', error);
            return false;
        }
    },

    createTables() {
        if (!dbConnection) return;
        
        const queries = [
            `CREATE TABLE IF NOT EXISTS users (
                id TEXT PRIMARY KEY,
                nome TEXT NOT NULL,
                email TEXT NOT NULL UNIQUE,
                passwordHash TEXT NOT NULL,
                role TEXT NOT NULL,
                createdAt TEXT,
                updatedAt TEXT,
                attempts INTEGER DEFAULT 0,
                lockedUntil TEXT
            )`,
            `CREATE TABLE IF NOT EXISTS filiais (
                id TEXT PRIMARY KEY,
                nome TEXT NOT NULL,
                endereco TEXT,
                cidade TEXT,
                responsavel TEXT,
                modalidades TEXT,
                status TEXT
            )`,
            `CREATE TABLE IF NOT EXISTS alunos (
                id TEXT PRIMARY KEY,
                nome TEXT NOT NULL,
                cpf TEXT,
                nascimento TEXT,
                telefone TEXT,
                email TEXT,
                filialId TEXT,
                modalidade TEXT,
                faixa TEXT,
                status TEXT,
                matricula TEXT
            )`,
            `CREATE TABLE IF NOT EXISTS instrutores (
                id TEXT PRIMARY KEY,
                nome TEXT NOT NULL,
                cpf TEXT,
                tipo TEXT,
                especialidade TEXT,
                faixa TEXT,
                filiais TEXT,
                cargaHoraria INTEGER,
                salario REAL,
                status TEXT
            )`,
            `CREATE TABLE IF NOT EXISTS mensalidades (
                id TEXT PRIMARY KEY,
                alunoId TEXT,
                filialId TEXT,
                referencia TEXT,
                vencimento TEXT,
                dataPagamento TEXT,
                valor REAL,
                metodo TEXT,
                status TEXT
            )`,
            `CREATE TABLE IF NOT EXISTS despesas (
                id TEXT PRIMARY KEY,
                descricao TEXT,
                valor REAL,
                data TEXT,
                categoria TEXT,
                filialId TEXT
            )`,
            `CREATE TABLE IF NOT EXISTS eventos (
                id TEXT PRIMARY KEY,
                nome TEXT,
                tipo TEXT,
                descricao TEXT,
                data TEXT,
                horario TEXT,
                filialId TEXT,
                participantes TEXT
            )`,
            `CREATE TABLE IF NOT EXISTS turmas (
                id TEXT PRIMARY KEY,
                nome TEXT,
                modalidade TEXT,
                instrutorId TEXT,
                filialId TEXT,
                horaInicio TEXT,
                horaFim TEXT,
                dias TEXT,
                vagas INTEGER,
                inscritos TEXT,
                nivel TEXT,
                status TEXT
            )`,
            `CREATE TABLE IF NOT EXISTS presencas (
                id TEXT PRIMARY KEY,
                turmaId TEXT,
                alunoId TEXT,
                data TEXT,
                status TEXT,
                obs TEXT
            )`
        ];

        for (const query of queries) {
            try {
                dbConnection.run(query);
            } catch (error) {
                console.warn('[DB] Tabela já existe ou erro:', error.message);
            }
        }
    },

    async seedAdmin() {
        if (!dbConnection) return;
        
        const now = new Date().toISOString();

        function isValidBcryptHash(value) {
            return typeof value === 'string' && /^\$2[aby]\$\d{2}\$[A-Za-z0-9./]{53}$/.test(value);
        }

        const defaultAdminPassword = 'Senha123!';
        const defaultGestorPassword = 'Senha123!';
        const adminHash = isValidBcryptHash(process.env.ADMIN_PASSWORD_HASH)
            ? process.env.ADMIN_PASSWORD_HASH
            : await bcrypt.hash(defaultAdminPassword, 10);
        const gestorHash = isValidBcryptHash(process.env.GESTOR_PASSWORD_HASH)
            ? process.env.GESTOR_PASSWORD_HASH
            : await bcrypt.hash(defaultGestorPassword, 10);
        
        const adminUsers = [
            {
                id: process.env.ADMIN_ID || 'u_admin',
                nome: process.env.ADMIN_NAME || 'Administrador',
                email: (process.env.ADMIN_EMAIL || 'admin@academia.com').toLowerCase(),
                passwordHash: adminHash,
                role: process.env.ADMIN_ROLE || 'Administrador',
                defaultPassword: defaultAdminPassword
            },
            {
                id: process.env.GESTOR_ID || 'u_gestor',
                nome: process.env.GESTOR_NAME || 'Gestor de Filial',
                email: (process.env.GESTOR_EMAIL || 'gestor@academia.com').toLowerCase(),
                passwordHash: gestorHash,
                role: process.env.GESTOR_ROLE || 'Gestor',
                defaultPassword: defaultGestorPassword
            }
        ];
        
        for (const user of adminUsers) {
            try {
                const existingUser = DB.fetchOne(
                    'SELECT id, passwordHash FROM users WHERE id = ? OR role = ?',
                    [user.id, user.role]
                );
                
                const exists = !!existingUser;
                if (!exists) {
                    dbConnection.run(
                        `INSERT INTO users (id, nome, email, passwordHash, role, createdAt, updatedAt, attempts)
                         VALUES (?, ?, ?, ?, ?, ?, ?, 0)`,
                        [user.id, user.nome, user.email, user.passwordHash, user.role, now, now]
                    );
                    console.log(`[DB] ✓ Usuário ${user.id} criado com hash: ${user.passwordHash.substring(0, 20)}...`);
                    continue;
                }

                const existingHash = existingUser.passwordHash;
                if (!isValidBcryptHash(existingHash)) {
                    const replacementHash = isValidBcryptHash(process.env[`ADMIN_PASSWORD_HASH`]) || isValidBcryptHash(process.env[`GESTOR_PASSWORD_HASH`])
                        ? user.passwordHash
                        : await bcrypt.hash(user.defaultPassword, 10);
                    dbConnection.run(
                        'UPDATE users SET passwordHash = ?, email = ?, nome = ?, role = ?, updatedAt = ? WHERE id = ?',
                        [replacementHash, user.email, user.nome, user.role, now, user.id]
                    );
                    console.log(`[DB] ✓ Usuário ${user.id} tinha hash inválido e foi atualizado para um bcrypt válido`);
                }
            } catch (error) {
                console.warn(`[DB] Usuário ${user.id} já existe ou erro:`, error.message);
            }
        }
    },

    save() {
        if (!dbConnection || !DB_PATH) return;
        try {
            const data = dbConnection.export();
            fs.writeFileSync(DB_PATH, Buffer.from(data));
            console.log('[DB] Banco salvo com sucesso');
        } catch (error) {
            console.error('[DB] Erro ao salvar banco:', error);
        }
    },

    escapeSqlParam(value) {
        return String(value).replace(/'/g, "''");
    },

    fetchAll(sql, params = []) {
        try {
            if (!dbConnection) return [];
            let processedSql = sql;
            params.forEach((param) => {
                const escaped = `'${this.escapeSqlParam(param)}'`;
                processedSql = processedSql.replace(/\?/, escaped);
            });
            const result = dbConnection.exec(processedSql);
            if (!result || !result[0]) return [];
            const { columns, values } = result[0];
            return values.map((row) => Object.fromEntries(row.map((value, index) => [columns[index], value])));
        } catch (error) {
            console.warn('[DB] Erro ao executar SQL:', error.message);
            return [];
        }
    },

    fetchOne(sql, params = []) {
        const rows = this.fetchAll(sql, params);
        return rows.length > 0 ? rows[0] : null;
    },

    getTableColumns(table) {
        try {
            if (!dbConnection) return [];
            const result = dbConnection.exec(`PRAGMA table_info(${table})`);
            if (!result || !result[0]) return [];
            return result[0].values.map((row) => row[1]);
        } catch (error) {
            console.warn('[DB] Erro ao obter colunas da tabela:', error.message);
            return [];
        }
    },

    getTableInfo(table) {
        try {
            if (!dbConnection) return [];
            const result = dbConnection.exec(`PRAGMA table_info(${table})`);
            if (!result || !result[0]) return [];
            return result[0].values.map((row) => ({
                cid: row[0],
                name: row[1],
                type: row[2],
                notnull: row[3],
                dflt_value: row[4],
                pk: row[5]
            }));
        } catch (error) {
            console.warn('[DB] Erro ao obter informações da tabela:', error.message);
            return [];
        }
    },

    parseRowJsonFields(table, row) {
        const jsonFields = CONFIG.tableJsonFields[table] || [];
        jsonFields.forEach((field) => {
            if (row[field] && typeof row[field] === 'string') {
                try {
                    row[field] = JSON.parse(row[field]);
                } catch (error) {
                    // preserve raw value if parsing fails
                }
            }
        });
        return row;
    }
};

// ==================== API ROUTES ====================

const SERVER_VERSION = {
    name: 'AcademiaPro+',
    env: process.env.NODE_ENV || 'development',
    startedAt: new Date().toISOString(),
    serverFile: 'server.js'
};

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/version', (req, res) => {
    try {
        const stats = fs.statSync(DB_PATH);
        res.json({
            success: true,
            version: SERVER_VERSION,
            serverFileModified: stats.mtime.toISOString(),
            databasePath: DB_PATH
        });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// Authentication
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, error: 'Email e senha são obrigatórios' });
        }

        const normalizedEmail = String(email).trim().toLowerCase();

        if (!dbConnection) {
            return res.status(500).json({ success: false, error: 'Banco de dados indisponível' });
        }

        console.log('[LOGIN] req.body:', req.body);
        console.log('[LOGIN] normalizedEmail:', normalizedEmail);

        const user = DB.fetchOne(
            'SELECT id, nome, email, passwordHash, role, attempts, lockedUntil FROM users WHERE email = ?',
            [normalizedEmail]
        );

        if (!user) {
            return res.status(401).json({ success: false, error: 'Email ou senha incorretos' });
        }

        console.log('[LOGIN] Usuário encontrado:', { id: user.id, email: user.email, role: user.role });

        const { id, nome, email: userEmail, passwordHash, role, attempts, lockedUntil } = user;

        // Check lockout
        if (lockedUntil) {
            const lockTime = new Date(lockedUntil);
            if (lockTime > new Date()) {
                return res.status(401).json({ success: false, error: 'Conta bloqueada. Tente novamente mais tarde.' });
            }
        }

        // Verify password
        console.log(`[LOGIN] Tentando login para: ${normalizedEmail}`);
        console.log(`[LOGIN] Hash encontrado: ${passwordHash ? passwordHash.substring(0, 20) + '...' : 'NULL'}`);
        const passwordMatch = await bcrypt.compare(password, passwordHash);
        console.log(`[LOGIN] Senha corresponde: ${passwordMatch}`);

        if (!passwordMatch) {
            const newAttempts = (attempts || 0) + 1;
            const maxAttempts = parseInt(process.env.MAX_LOGIN_ATTEMPTS) || 5;

            if (newAttempts >= maxAttempts) {
                const lockoutTime = new Date(Date.now() + (parseInt(process.env.LOCKOUT_TIME) || 900000));
                dbConnection.run(
                    'UPDATE users SET attempts = ?, lockedUntil = ? WHERE id = ?',
                    [newAttempts, lockoutTime.toISOString(), id]
                );
                DB.save();
                return res.status(401).json({ success: false, error: 'Muitas tentativas. Conta bloqueada por 15 minutos.' });
            }

            dbConnection.run(
                'UPDATE users SET attempts = ? WHERE id = ?',
                [newAttempts, id]
            );
            DB.save();

            return res.status(401).json({ success: false, error: 'Email ou senha incorretos' });
        }

        // Clear attempts
        dbConnection.run(
            'UPDATE users SET attempts = 0, lockedUntil = NULL WHERE id = ?',
            [id]
        );
        DB.save();

        console.log(`[Auth] ✓ Login bem-sucedido para ${email}`);
        res.json({
            success: true,
            user: { id, nome, email: userEmail, role }
        });
    } catch (error) {
        console.error('[Auth] ✗ Erro:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

app.get('/api/auth/admin-status', (req, res) => {
    try {
        if (!dbConnection) {
            return res.status(500).json({ exists: false, error: 'Banco de dados indisponível' });
        }

        const admin = DB.fetchOne('SELECT id, nome, email, role FROM users WHERE role = ?', ['Administrador']);
        res.json({ exists: !!admin, admin });
    } catch (error) {
        console.error('[Auth] Erro ao verificar administrador:', error);
        res.status(500).json({ exists: false, error: error.message });
    }
});

app.post('/api/auth/create-admin', async (req, res) => {
    try {
        const { nome, email, password } = req.body;

        if (!nome || !email || !password) {
            return res.status(400).json({ success: false, error: 'Nome, email e senha são obrigatórios' });
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
            return res.status(400).json({ success: false, error: 'Email inválido' });
        }

        if (password.length < 8) {
            return res.status(400).json({ success: false, error: 'Senha deve ter no mínimo 8 caracteres' });
        }

        if (!dbConnection) {
            return res.status(500).json({ success: false, error: 'Banco de dados indisponível' });
        }

        const existingAdmin = DB.fetchOne('SELECT id FROM users WHERE role = ?', ['Administrador']);
        if (existingAdmin) {
            return res.status(400).json({ success: false, error: 'Administrador já existe' });
        }

        const existingEmail = DB.fetchOne('SELECT id FROM users WHERE email = ?', [normalizedEmail]);
        if (existingEmail) {
            return res.status(400).json({ success: false, error: 'Email já cadastrado' });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const now = new Date().toISOString();
        const userId = process.env.ADMIN_ID || 'u_admin';

        dbConnection.run(
            `INSERT INTO users (id, nome, email, passwordHash, role, createdAt, updatedAt, attempts, lockedUntil)
             VALUES (?, ?, ?, ?, ?, ?, ?, 0, NULL)`,
            [userId, nome.trim(), normalizedEmail, passwordHash, 'Administrador', now, now]
        );

        DB.save();
        console.log(`[Auth] ✓ Administrador criado: ${normalizedEmail}`);
        res.json({ success: true, user: { id: userId, nome: nome.trim(), email: normalizedEmail, role: 'Administrador' } });
    } catch (error) {
        console.error('[Auth] Erro ao criar administrador:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Database operations
app.get('/api/db/load', (req, res) => {
    try {
        if (!dbConnection) {
            return res.status(500).json({ error: 'Banco de dados indisponível' });
        }

        const result = {};
        for (const table of CONFIG.validTables) {
            try {
                const rows = DB.fetchAll(`SELECT * FROM ${table}`);
                result[table] = rows.map((row) => DB.parseRowJsonFields(table, row));
            } catch (error) {
                console.warn(`[DB] Erro ao carregar ${table}:`, error.message);
                result[table] = [];
            }
        }

        res.json(result);
    } catch (error) {
        console.error('[DB] Erro ao carregar dados:', error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/db/save-table', (req, res) => {
    try {
        const { table, data } = req.body;

        if (!CONFIG.validTables.includes(table)) {
            return res.status(400).json({ error: 'Tabela inválida' });
        }

        if (!dbConnection) {
            return res.status(500).json({ error: 'Banco de dados indisponível' });
        }

        if (!Array.isArray(data)) {
            return res.status(400).json({ error: 'Dados devem ser um array' });
        }

        // Clear and insert
        dbConnection.run(`DELETE FROM ${table}`);

        if (data.length > 0) {
            const tableInfo = DB.getTableInfo(table);
            const tableColumns = tableInfo.map((column) => column.name);
            const requiredColumns = tableInfo
                .filter((column) => column.notnull === 1 && column.dflt_value === null)
                .map((column) => column.name);

            const validRows = data.filter((row) => {
                return requiredColumns.every((col) => row[col] !== undefined && row[col] !== null);
            });

            if (validRows.length === 0) {
                return res.status(400).json({ error: 'Nenhuma linha válida para inserir nesta tabela. Campos obrigatórios ausentes.' });
            }

            if (validRows.length < data.length) {
                console.warn(`[DB] Ignorando ${data.length - validRows.length} linha(s) inválida(s) ao salvar tabela ${table}`);
            }

            const columns = Object.keys(validRows[0]).filter((col) => tableColumns.includes(col));
            if (columns.length === 0) {
                return res.status(400).json({ error: 'Nenhuma coluna válida para inserir nesta tabela' });
            }

            const placeholders = columns.map(() => '?').join(',');

            dbConnection.run(`DELETE FROM ${table}`);

            for (const row of validRows) {
                const values = columns.map((col) => {
                    const value = row[col];
                    if (CONFIG.tableJsonFields[table]?.includes(col) && typeof value === 'object') {
                        return JSON.stringify(value);
                    }
                    return value ?? null;
                });

                dbConnection.run(
                    `INSERT INTO ${table} (${columns.join(',')}) VALUES (${placeholders})`,
                    values
                );
            }
        }

        DB.save();
        res.json({ success: true });
    } catch (error) {
        console.error('[DB] Erro ao salvar tabela:', error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/db/save-all', (req, res) => {
    try {
        const data = req.body;

        if (!dbConnection) {
            return res.status(500).json({ error: 'Banco de dados indisponível' });
        }

        for (const [table, records] of Object.entries(data)) {
            if (Array.isArray(records) && CONFIG.validTables.includes(table)) {
                dbConnection.run(`DELETE FROM ${table}`);

                if (records.length > 0) {
                    const tableInfo = DB.getTableInfo(table);
                    const tableColumns = tableInfo.map((column) => column.name);
                    const requiredColumns = tableInfo
                        .filter((column) => column.notnull === 1 && column.dflt_value === null)
                        .map((column) => column.name);

                    const validRows = records.filter((row) => {
                        return requiredColumns.every((col) => row[col] !== undefined && row[col] !== null);
                    });

                    if (validRows.length === 0) {
                        console.warn(`[DB] Nenhuma linha válida para inserir na tabela ${table}; pulando.`);
                        continue;
                    }

                    if (validRows.length < records.length) {
                        console.warn(`[DB] Ignorando ${records.length - validRows.length} linha(s) inválida(s) ao salvar tabela ${table}`);
                    }

                    const columns = Object.keys(validRows[0]).filter((col) => tableColumns.includes(col));
                    if (columns.length === 0) {
                        continue;
                    }

                    const placeholders = columns.map(() => '?').join(',');

                    dbConnection.run(`DELETE FROM ${table}`);

                    for (const row of validRows) {
                        const values = columns.map((col) => {
                            const value = row[col];
                            if (CONFIG.tableJsonFields[table]?.includes(col) && typeof value === 'object') {
                                return JSON.stringify(value);
                            }
                            return value ?? null;
                        });

                        dbConnection.run(
                            `INSERT INTO ${table} (${columns.join(',')}) VALUES (${placeholders})`,
                            values
                        );
                    }
                }
            }
        }

        DB.save();
        res.json({ success: true });
    } catch (error) {
        console.error('[DB] Erro ao salvar em batch:', error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/db/clear-all', (req, res) => {
    try {
        if (!dbConnection) {
            return res.status(500).json({ error: 'Banco de dados indisponível' });
        }

        for (const table of CONFIG.validTables) {
            dbConnection.run(`DELETE FROM ${table}`);
        }

        DB.save();
        res.json({ success: true });
    } catch (error) {
        console.error('[DB] Erro ao limpar banco:', error);
        res.status(500).json({ error: error.message });
    }
});

// ==================== USER MANAGEMENT ====================

// Create new user with password hashing
app.post('/api/users/create', async (req, res) => {
    try {
        const { nome, email, password, role } = req.body;

        if (!nome || !email || !password || !role) {
            return res.status(400).json({ success: false, error: 'Nome, email, senha e role são obrigatórios' });
        }

        if (!dbConnection) {
            return res.status(500).json({ success: false, error: 'Banco de dados indisponível' });
        }

        // Check if email already exists
        const existingUser = DB.fetchOne('SELECT id FROM users WHERE email = ?', [email.toLowerCase()]);
        if (existingUser) {
            return res.status(400).json({ success: false, error: 'Email já cadastrado' });
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 10);
        const now = new Date().toISOString();
        const userId = `u_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

        // Insert user
        dbConnection.run(
            `INSERT INTO users (id, nome, email, passwordHash, role, createdAt, updatedAt, attempts, lockedUntil)
             VALUES (?, ?, ?, ?, ?, ?, ?, 0, NULL)`,
            [userId, nome, email.toLowerCase(), passwordHash, role, now, now]
        );

        DB.save();
        console.log(`[Users] ✓ Usuário criado: ${nome} (${email})`);
        res.json({ success: true, user: { id: userId, nome, email, role } });
    } catch (error) {
        console.error('[Users] Erro ao criar usuário:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Update user (admin only, with optional password change)
app.put('/api/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { nome, email, password, role } = req.body;

        if (!nome || !email || !role) {
            return res.status(400).json({ success: false, error: 'Nome, email e role são obrigatórios' });
        }

        if (!dbConnection) {
            return res.status(500).json({ success: false, error: 'Banco de dados indisponível' });
        }

        // Check if email already exists for another user
        const existingUser = DB.fetchOne('SELECT id FROM users WHERE email = ? AND id != ?', [email.toLowerCase(), id]);
        if (existingUser) {
            return res.status(400).json({ success: false, error: 'Email já cadastrado por outro usuário' });
        }

        const now = new Date().toISOString();
        let query, params;

        if (password) {
            // Update with new password
            const passwordHash = await bcrypt.hash(password, 10);
            query = 'UPDATE users SET nome = ?, email = ?, passwordHash = ?, role = ?, updatedAt = ? WHERE id = ?';
            params = [nome, email.toLowerCase(), passwordHash, role, now, id];
        } else {
            // Update without password change
            query = 'UPDATE users SET nome = ?, email = ?, role = ?, updatedAt = ? WHERE id = ?';
            params = [nome, email.toLowerCase(), role, now, id];
        }

        const result = dbConnection.run(query, params);

        if (result.changes === 0) {
            return res.status(404).json({ success: false, error: 'Usuário não encontrado' });
        }

        DB.save();
        console.log(`[Users] ✓ Usuário atualizado: ${nome} (${email})`);
        res.json({ success: true });
    } catch (error) {
        console.error('[Users] Erro ao atualizar usuário:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Delete user (admin only)
app.delete('/api/users/:id', (req, res) => {
    try {
        const { id } = req.params;

        if (!dbConnection) {
            return res.status(500).json({ success: false, error: 'Banco de dados indisponível' });
        }

        // Don't allow deleting the last admin
        const adminCount = DB.fetchOne('SELECT COUNT(*) as count FROM users WHERE role = ?', ['Administrador']);
        const userRole = DB.fetchOne('SELECT role FROM users WHERE id = ?', [id]);

        if (adminCount && adminCount.count <= 1 &&
            userRole && userRole.role === 'Administrador') {
            return res.status(400).json({ success: false, error: 'Não é possível excluir o último administrador' });
        }

        const result = dbConnection.run('DELETE FROM users WHERE id = ?', [id]);

        if (result.changes === 0) {
            return res.status(404).json({ success: false, error: 'Usuário não encontrado' });
        }

        DB.save();
        console.log(`[Users] ✓ Usuário excluído: ${id}`);
        res.json({ success: true });
    } catch (error) {
        console.error('[Users] Erro ao excluir usuário:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// ==================== HEALTH CHECK ====================
app.get('/api/health', (req, res) => {
    try {
        const dbStatus = dbConnection ? 'connected' : 'disconnected';
        const uptime = process.uptime();
        const memoryUsage = process.memoryUsage();

        res.json({
            status: 'healthy',
            timestamp: new Date().toISOString(),
            uptime: `${Math.floor(uptime)}s`,
            database: dbStatus,
            memory: {
                rss: `${Math.round(memoryUsage.rss / 1024 / 1024)}MB`,
                heapUsed: `${Math.round(memoryUsage.heapUsed / 1024 / 1024)}MB`,
                heapTotal: `${Math.round(memoryUsage.heapTotal / 1024 / 1024)}MB`
            },
            version: '1.0.0'
        });
    } catch (error) {
        res.status(500).json({
            status: 'unhealthy',
            error: error.message,
            timestamp: new Date().toISOString()
        });
    }
});

// ==================== SERVER STARTUP ====================
async function startServer() {
    try {
        const dbInitialized = await DB.init();
        if (!dbInitialized) {
            console.error('[Server] Falha ao inicializar banco de dados');
            process.exit(1);
        }

        app.listen(PORT, () => {
            console.log(`[Server] ✓ AcademiaPro+ rodando em http://localhost:${PORT}`);
            console.log(`[Server] Acesse: http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('[Server] ✗ Erro ao iniciar:', error);
        process.exit(1);
    }
}

startServer();

module.exports = app;
