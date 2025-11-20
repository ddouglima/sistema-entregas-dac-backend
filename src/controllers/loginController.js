const db = require('../config/database');
const bcrypt = require('bcryptjs'); // Necessário para comparar a senha

// Função principal de login
async function login(req, res) {
    const { login, senha } = req.body;

    // 1. Validar entrada (opcional, mas recomendado)
    if (!login || !senha) {
        return res.status(400).json({ message: 'Login e senha são obrigatórios.' });
    }

    try {
        // 2. Buscar o usuário pelo login (assumindo tbUsuarios)
        const [rows] = await db.execute(
            'SELECT usuario_id, nome, login, senha FROM tbUsuarios WHERE login = ?',
            [login]
        );
        const usuario = rows[0];

        if (!usuario) {
            // Se o usuário não existe, retorne erro genérico
            return res.status(401).json({ message: 'Credenciais inválidas.' });
        }

        // 3. Comparar a senha informada com o hash salvo no BD
        const senhaCorreta = await bcrypt.compare(senha, usuario.senha);

        if (!senhaCorreta) {
            // Se a senha não confere, retorne erro genérico
            return res.status(401).json({ message: 'Credenciais inválidas.' });
        }

        // 4. Sucesso no Login
        // Em um sistema real, você geraria um token (JWT) aqui.
        res.json({ 
            message: 'Login bem-sucedido!', 
            usuario: { 
                id: usuario.usuario_id, 
                nome: usuario.nome 
            } 
        });

    } catch (error) {
        console.error('Erro no processo de login:', error);
        res.status(500).json({ message: 'Erro interno do servidor.' });
    }
}

module.exports = { login };