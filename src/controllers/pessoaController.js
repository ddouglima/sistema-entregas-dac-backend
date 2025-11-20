const db = require('../config/database');

// --- C R E A T E (Incluir) ---
async function incluir(req, res) {
    const { nome, cpf, nascimento, telefone, pessoa_tipo_id } = req.body;
    const dataAtual = new Date();

    try {
        const query = `
            INSERT INTO tbPessoas (nome, cpf, nascimento, telefone, pessoa_tipo_id, atualizado_por) 
            VALUES (?, ?, ?, ?, ?, NULL)
        `;
        // OBS: 'atualizado_por' pode ser NULL ou preenchido com o ID do usuário logado
        
        const [result] = await db.execute(query, [nome, cpf, nascimento, telefone, pessoa_tipo_id]);

        res.status(201).json({ 
            message: 'Pessoa cadastrada com sucesso!', 
            pessoa_id: result.insertId 
        });

    } catch (error) {
        if (error.errno === 1062) { // Erro de chave duplicada (ex: CPF já existe)
            return res.status(409).json({ message: 'CPF já cadastrado.' });
        }
        console.error('Erro ao incluir pessoa:', error);
        res.status(500).json({ message: 'Erro interno ao cadastrar pessoa.' });
    }
}

// --- R E A D (Listar) ---
async function listar(req, res) {
    try {
        const query = `
            SELECT pessoa_id, nome, cpf, nascimento, telefone, pessoa_tipo_id 
            FROM tbPessoas
        `;
        
        const [pessoas] = await db.execute(query);

        res.json(pessoas);

    } catch (error) {
        console.error('Erro ao listar pessoas:', error);
        res.status(500).json({ message: 'Erro interno ao listar pessoas.' });
    }
}

// --- U P D A T E (Editar) ---
async function editar(req, res) {
    const { id } = req.params; 
    const { nome, cpf, nascimento, telefone, pessoa_tipo_id } = req.body;
    const dataAtual = new Date();

    try {
        const query = `
            UPDATE tbPessoas 
            SET nome = ?, cpf = ?, nascimento = ?, telefone = ?, pessoa_tipo_id = ?, atualizado_por = NULL 
            WHERE pessoa_id = ?
        `; // Usando NULL para atualizado_por por simplicidade
        
        const [result] = await db.execute(query, [nome, cpf, nascimento, telefone, pessoa_tipo_id, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Pessoa não encontrada.' });
        }

        res.json({ message: 'Pessoa atualizada com sucesso!' });

    } catch (error) {
        console.error('Erro ao editar pessoa:', error);
        res.status(500).json({ message: 'Erro interno ao atualizar pessoa.' });
    }
}

// --- D E L E T E (Excluir) ---
async function excluir(req, res) {
    const { id } = req.params;

    try {
        const query = 'DELETE FROM tbPessoas WHERE pessoa_id = ?';
        
        const [result] = await db.execute(query, [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Pessoa não encontrada.' });
        }

        res.json({ message: 'Pessoa excluída com sucesso!' });

    } catch (error) {
        if (error.errno === 1451) { // Erro de chave estrangeira
            return res.status(409).json({ message: 'Não é possível excluir: A Pessoa está ligada a Entregas ou Usuários.' });
        }
        console.error('Erro ao excluir pessoa:', error);
        res.status(500).json({ message: 'Erro interno ao excluir pessoa.' });
    }
}

module.exports = { incluir, listar, editar, excluir };