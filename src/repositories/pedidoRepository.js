import { db } from "../configs/database.js";

const pedidoRepository = {
    criar: async (pedido, itemPed) => {
        const conn = await db.getConnection();
        try {
            await conn.beginTransaction();

            const sqlPed = 'INSERT INTO pedidos (ClienteId, SubTotal, Status) VALUES (?, ?, ?, ?);';
            const valuesPed = [pedido.clienteId, pedido.subTotal, pedido.status];
            const [rowsPed] = await conn.execute(sqlPed, valuesPed);

            const idpedido = rowsPed.insertId;

            itemPed.forEach(async element => {
                const sqlItemPed = 'INSERT INTO itensPedidos (pedidoId, ProdutoId, Quantidade, ValorItem) VALUES (?, ?);';
                const valuesItemPed = [rowsPed.insertId, element.pedidoId, element.produtoId, element.produtoId, element.quantidade];
                await conn.execute(sqlItemPed, valuesItemPed);
            });


            const sqlEnd = 'INSERT INTO enderecos (Idpedido, numero, logradouro, complemento, bairro, localidade, uf, estado, regiao) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);';
            const valuesEnd = [idpedido, endereco.numero, endereco.logradouro, endereco.complemento, endereco.bairro, endereco.localidade, endereco.uf, endereco.estado, endereco.regiao];
            const [rowsEnd] = await conn.execute(sqlEnd, valuesEnd);


            await conn.commit();
            return { rowsPed, rowsItemPed, rowsEnd };
        } catch (error) {
            await conn.rollback();
            throw new Error(error);
        }
        finally {
            conn.release();
        }
    },

    editar: async (idpedido, pedido, telefone, endereco) => {
        const conn = await db.getConnection();
        try {
            await conn.beginTransaction();

            const sqlPed = 'UPDATE pedidos SET Nome = ?, Cpf = ?, Cep = ? WHERE Id = ?;';
            const valuesPed = [pedido.nome, pedido.cpf, pedido.cep, idpedido];
            const [rowsPed] = await conn.execute(sqlPed, valuesPed);

            const sqlTel = 'UPDATE itensPedidos SET Telefone = ? WHERE Idpedido = ?;';
            const valuesTel = [telefone.telefone, idpedido];
            const [rowsTel] = await conn.execute(sqlTel, valuesTel);

            const sqlEnd = 'UPDATE enderecos SET numero = ?, logradouro = ?, complemento = ?, bairro = ?, localidade = ?, uf = ?, estado = ?, regiao = ? WHERE Idpedido = ?;';
            const valuesEnd = [endereco.numero, endereco.logradouro, endereco.complemento, endereco.bairro, endereco.localidade, endereco.uf, endereco.estado, endereco.regiao, idpedido];
            const [rowsEnd] = await conn.execute(sqlEnd, valuesEnd);

            await conn.commit();
            return { rowsPed, rowsTel, rowsEnd };
        } catch (error) {
            await conn.rollback();
            throw error;
        } finally {
            conn.release();
        }
    },

    buscarPorCpf: async (cpf) => {
        const sql = 'SELECT * FROM pedidos WHERE cpf = ?;';
        const value = cpf;
        const [rows] = await db.execute(sql, [value]);
        return rows;
    },

    selecionar: async () => {
        const sql = 'SELECT pedidos.Id, pedidos.Nome, pedidos.Cpf, pedidos.Cep, pedidos.DataCad, itensPedidos.Telefone, enderecos.numero, enderecos.logradouro, enderecos.complemento, enderecos.bairro, enderecos.localidade, enderecos.uf, enderecos.estado, enderecos.regiao FROM pedidos LEFT JOIN itensPedidos ON itensPedidos.Idpedido = pedidos.Id LEFT JOIN enderecos ON enderecos.Idpedido = pedidos.Id;';
        const [rows] = await db.execute(sql);
        return rows;
    },

    deletar: async (idpedido) => {
        const conn = await db.getConnection();
        try {
            await conn.beginTransaction();

            const sqlTel = 'DELETE FROM itensPedidos WHERE Idpedido = ?;';
            const [rowsTel] = await conn.execute(sqlTel, [idpedido]);

            const sqlEnd = 'DELETE FROM enderecos WHERE Idpedido = ?;';
            const [rowsEnd] = await conn.execute(sqlEnd, [idpedido]);

            const sqlPed = 'DELETE FROM pedidos WHERE Id = ?;';
            const [rowsPed] = await conn.execute(sqlPed, [idpedido]);

            await conn.commit();

            return { rowsPed, rowsTel, rowsEnd };
        } catch (error) {
            await conn.rollback();
            throw error;
        } finally {
            conn.release();
        }
    },

    selecionarId: async (id) => {
        const sql = 'SELECT pedidos.Id, pedidos.Nome, pedidos.Cpf, pedidos.Cep, pedidos.DataCad, itensPedidos.Telefone, enderecos.numero, enderecos.logradouro, enderecos.complemento, enderecos.bairro, enderecos.localidade, enderecos.uf, enderecos.estado, enderecos.regiao FROM pedidos LEFT JOIN itensPedidos ON itensPedidos.Idpedido = pedidos.Id LEFT JOIN enderecos ON enderecos.Idpedido = pedidos.Id WHERE pedidos.Id = ?;';
        const [rows] = await db.execute(sql, [id]);
        return rows;
    }
};

export default pedidoRepository;