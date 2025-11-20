const db = require('../config/database');

// --- C R E A T E (Incluir) ---
async function incluir(req, res) {
    // datatime é um campo TIMESTAMP no DER, que aceita a data/hora atual por padrão
    const { destinatario_id, entrega_status_id } = req.body; 
    const dataAtual = new Date();

    try {
        const query = `
            INSERT INTO tbEntregas (datahora, destinatario_id, entrega_status_id, atualizado_por, atualizado_em) 
            VALUES (?, ?, ?, NULL, ?)
        `;
        
        const [result] = await db.execute(query, [dataAtual, destinatario_id, entrega_status_id, dataAtual]);

        res.status(201).json({ 
            message: 'Entrega registrada com sucesso!', 
            entrega_id: result.insertId 
        });

    } catch (error) {
        console.error('Erro ao registrar entrega:', error);
        res.status(500).json({ message: 'Erro interno ao registrar entrega.' });
    }
}

// --- R E A D (Listar) ---
async function listar(req, res) {
    try {
        // Usando JOIN para trazer a descrição do status
        const query = `
            SELECT 
                e.entrega_id, 
                e.datahora, 
                e.destinatario_id, 
                s.descricao AS status_descricao,
                e.entrega_status_id
            FROM 
                tbEntregas e
            JOIN 
                dominio_ttEntregaStatus s ON e.entrega_status_id = s.entrega_status_id
            ORDER BY e.datahora DESC
        `;
        
        const [entregas] = await db.execute(query);

        res.json(entregas);

    } catch (error) {
        console.error('Erro ao listar entregas:', error);
        res.status(500).json({ message: 'Erro interno ao listar entregas.' });
    }
}

// --- U P D A T E (Editar) ---
async function editar(req, res) {
    const { id } = req.params; 
    const { destinatario_id, entrega_status_id } = req.body;
    const dataAtual = new Date();

    try {
        const query = `
            UPDATE tbEntregas 
            SET destinatario_id = ?, entrega_status_id = ?, atualizado_em = ?
            WHERE entrega_id = ?
        `;
        
        const [result] = await db.execute(query, [destinatario_id, entrega_status_id, dataAtual, id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Entrega não encontrada.' });
        }

        res.json({ message: 'Entrega atualizada com sucesso!' });

    } catch (error) {
        console.error('Erro ao editar entrega:', error);
        res.status(500).json({ message: 'Erro interno ao atualizar entrega.' });
    }
}

// --- D E L E T E (Excluir) ---
async function excluir(req, res) {
    const { id } = req.params;

    try {
        const query = 'DELETE FROM tbEntregas WHERE entrega_id = ?';
        
        const [result] = await db.execute(query, [id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Entrega não encontrada.' });
        }

        res.json({ message: 'Entrega excluída com sucesso!' });

    } catch (error) {
        console.error('Erro ao excluir entrega:', error);
        res.status(500).json({ message: 'Erro interno ao excluir entrega.' });
    }
}

module.exports = { incluir, listar, editar, excluir };