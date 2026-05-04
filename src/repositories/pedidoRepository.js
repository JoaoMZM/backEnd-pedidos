import { db } from "../configs/database.js";

const pedidoRepository = {
    criar: async (pedido, itemPed) => {
        const conn = await db.getConnection();
        try {
            await conn.beginTransaction();

            const sqlPed = 'INSERT INTO pedidos (ClienteId, SubTotal, Status) VALUES (?, ?, ?);';
            const valuesPed = [pedido.clienteId, pedido.subTotal, pedido.status];
            const [rowsPed] = await conn.execute(sqlPed, valuesPed);

            const idPedido = rowsPed.insertId;

            itemPed.forEach(async element => {
                const sqlItemPed = 'INSERT INTO itenspedidos (pedidoId, ProdutoId, Quantidade, ValorItem) VALUES (?, ?, ?, ?);';
                const valuesItemPed = [idPedido, element.produtoId, element.produtoId, element.quantidade];
                await conn.execute(sqlItemPed, valuesItemPed);
            });


            await conn.commit();
            return { rowsPed };
        } catch (error) {
            await conn.rollback();
            throw new Error(error);
        }
        finally {
            conn.release();
        }
    },

    adicionarItem: async (pedido, itemPed) => {
        const conn = await db.getConnection();
        try {
            await conn.beginTransaction();

            const idPedido = pedido.id;

            itemPed.forEach(async element => {
                const sqlItemPed = 'INSERT INTO itenspedidos (pedidoId, ProdutoId, Quantidade, ValorItem) VALUES (?, ?, ?, ?);';
                const valuesItemPed = [idPedido, element.produtoId, element.quantidade, element.valorItem];
                await conn.execute(sqlItemPed, valuesItemPed);
            });

            const sqlPed = 'UPDATE pedidos SET SubTotal = ? WHERE Id = ?'
            const valuesPed = [pedido.subTotal, idPedido];

            const rowsPed = await conn.execute(sqlPed, valuesPed);
            await conn.commit();
            return { rowsPed }
        } catch (error) {
            await conn.rollback();
            throw error;
        } finally {
            conn.release();
        }
    },
    updateItensPedidos: async (pedido, itemPedido) => {
        const conn = await db.getConnection();
        try {
            await conn.beginTransaction();

            const idPedido = pedido.id;
            console.log(idPedido)
            const sqlItemPed = 'UPDATE itenspedidos SET pedidoId = ?, ProdutoId = ?, Quantidade = ?, ValorItem = ? WHERE Id = ?;';
            const valuesItemPed = [idPedido, itemPedido.produtoId, itemPedido.quantidade, itemPedido.valorItem, itemPedido.id];
            await conn.execute(sqlItemPed, valuesItemPed);

            const sqlPed = 'UPDATE pedidos SET SubTotal = ? WHERE Id = ?'
            const valuesPed = [pedido.subTotal, idPedido];

            const rowsPed = await conn.execute(sqlPed, valuesPed);
            await conn.commit();
            return { rowsPed }
        } catch (error) {
            await conn.rollback();
            throw error;
        } finally {
            conn.release();
        }
    },
    deleteItem: async (id, pedido, idPedido) => {
        const conn = await db.getConnection();
        try {
            await conn.beginTransaction();

            const sqlItemPed = 'DELETE * FORM itenspedidos = Id ?;';
            const [rowsItemPed] = (sqlItemPed, [id]);


            const sqlPed = 'UPDATE pedidos SET SubTotal = ? WHERE Id = ?'
            const valuesPed = [pedido.subTotal, idPedido];
            const [rowsPed] = (valuesPed, sqlPed);

            await conn.commit();
            return { rowsItemPed, rowsPed }
        } catch (error) {
            await conn.rollback();
            throw error;
        } finally {
            conn.release();
        }
    },
    selectPedidoPorId: async (Id) => {
        const sql = 'SELECT * FROM pedidos WHERE id = ?;'
        const [rows] = await db.execute(sql, [Id]);

        return rows;
    },
    selectItemPorId: async (Id) => {
        const sql = 'SELECT * FROM itenspedidos WHERE Id = ?;'
        const [rows] = await db.execute(sql, [Id]);
        return rows;
    },
    buscarPorCpf: async (cpf) => {
        const sql = 'SELECT * FROM pedidos WHERE cpf = ?;';
        const value = cpf;
        const [rows] = await db.execute(sql, [value]);
        return rows;
    },
    selectItemPorPedido: async (idPedido) => {
        const sql = 'SELECT * FROM itensPedidos WHERE PedidoId = ?;';
        const [rows] = await db.execute(sql, [idPedido]);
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