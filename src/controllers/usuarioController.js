const db = require('../config/database');
const bcrypt = require('bcryptjs');

/**
 * Cadastra um novo usuário na tbUsuarios.
 */
async function incluir(req, res) {
    // Campos obrigatórios: nome, login e senha
    const { nome, login, senha } = req.body;
    const dataAtual = new Date();

    if (!nome || !login || !senha) {
        return res.status(400).json({ message: 'Todos os campos (nome, login, senha) são obrigatórios.' });
    }

    try {
        // 1. Criptografar a senha
        // O valor '10' é o custo do hash (saltRounds)
        const senhaHash = await bcrypt.hash(senha, 10);

        // 2. Montar e executar a query de inserção
        const query = `
            INSERT INTO tbUsuarios (nome, login, senha, atualizado_em) 
            VALUES (?, ?, ?, ?)
        `;
        
        const [result] = await db.execute(query, [
            nome, 
            login, 
            senhaHash, 
            dataAtual
        ]);

        // 3. Sucesso
        res.status(201).json({ 
            message: 'Usuário cadastrado com sucesso!', 
            usuario_id: result.insertId 
        });

    } catch (error) {
        // Erro 1062 do MySQL é de chave duplicada (por exemplo, se o login já existe)
        if (error.errno === 1062) { 
            return res.status(409).json({ message: 'Este login já está em uso.' });
        }
        console.error('Erro ao incluir usuário:', error);
        res.status(500).json({ message: 'Erro interno ao cadastrar usuário.' });
    }
}

// ...
// O restante do código do controller será adicionado abaixo.

async function listar(req, res) {
    try {
        // 1. Executar a query de seleção.
        // **IMPORTANTE**: Não selecione o campo 'senha' por segurança!
        const query = `
            SELECT usuario_id, nome, login, atualizado_em, atualizado_por 
            FROM tbUsuarios
        `;
        
        const [usuarios] = await db.execute(query);

        // 2. Sucesso
        res.json(usuarios);

    } catch (error) {
        console.error('Erro ao listar usuários:', error);
        res.status(500).json({ message: 'Erro interno ao listar usuários.' });
    }
}

module.exports = { incluir, listar };

/* Edita um usuário existente na tbUsuarios.
 */

async function editar(req, res) {
    const { id } = req.params; // ID do usuário a ser editado (vem da URL)
    let { nome, login, senha } = req.body; // Dados a serem atualizados
    const dataAtual = new Date();

    if (!nome && !login && !senha) {
        return res.status(400).json({ message: 'Nenhum campo para atualização fornecido.' });
    }

    try {
        let updateFields = [];
        let updateValues = [];

        // Verifica e criptografa a nova senha, se fornecida
        if (senha) {
            const senhaHash = await bcrypt.hash(senha, 10);
            updateFields.push('senha = ?');
            updateValues.push(senhaHash);
        }

        // Adiciona nome e login, se fornecidos
        if (nome) {
            updateFields.push('nome = ?');
            updateValues.push(nome);
        }
        if (login) {
            updateFields.push('login = ?');
            updateValues.push(login);
        }

        // Adiciona campos de auditoria
        updateFields.push('atualizado_em = ?');
        updateValues.push(dataAtual);

        if (updateFields.length === 0) {
            return res.status(400).json({ message: 'Nenhum dado válido para atualização.' });
        }

        // Monta a query
        const query = `
            UPDATE tbUsuarios 
            SET ${updateFields.join(', ')} 
            WHERE usuario_id = ?
        `;
        
        // Adiciona o ID ao final dos valores
        updateValues.push(id);

        const [result] = await db.execute(query, updateValues);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Usuário não encontrado.' });
        }

        res.json({ message: 'Usuário atualizado com sucesso!' });

    } catch (error) {
        console.error('Erro ao editar usuário:', error);
        res.status(500).json({ message: 'Erro interno ao atualizar usuário.' });
    }
}

/**
 * Exclui um usuário da tbUsuarios pelo ID.
 */

async function excluir(req, res) {
    const { id } = req.params; // ID do usuário a ser excluído

    try {
        const query = 'DELETE FROM tbUsuarios WHERE usuario_id = ?';
        
        const [result] = await db.execute(query, [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Usuário não encontrado.' });
        }

        res.json({ message: 'Usuário excluído com sucesso!' });

    } catch (error) {
        // Tratar erros de chave estrangeira (se o usuário estiver ligado a uma Pessoa/Entrega)
        if (error.errno === 1451) { 
            return res.status(409).json({ message: 'Não é possível excluir: Usuário está ligado a outros registros do sistema.' });
        }
        console.error('Erro ao excluir usuário:', error);
        res.status(500).json({ message: 'Erro interno ao excluir usuário.' });
    }
}

module.exports = { incluir, listar, editar, excluir };