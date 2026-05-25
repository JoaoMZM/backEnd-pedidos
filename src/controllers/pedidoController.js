import axios from "axios";
import { Pedido } from "../models/Pedido.js";
import pedidoRepository from "../repositories/pedidoRepository.js";
import { Status } from "../enum/statusPedido.js";
import { ItensPedido } from "../models/ItensPedido.js";

const pedidoController = {
    criar: async (req, res) => {
        try {
            let { clienteId, itens } = req.body;

            const itensPedido = itens.map(item =>
                ItensPedido.criar({
                    produtoId: item.produtoId,
                    quantidade: item.quantidade,
                    valorItem: item.valorItem
                })
            );

            const subTotalItens = ItensPedido.calcularSubTotal(itensPedido);
            const pedido = Pedido.editar({ clienteId, subTotalItens, status: Status.ABERTO })

            console.log(pedido, itensPedido)
            const result = await pedidoRepository.criar(pedido, itensPedido);

            return res.status(201).json({ result });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Ocorreu um erro no servidor', errorMessage: error.message });
        }
    },
    criarItem: async (req, res) => {
        let pedidoId = req.params.id;
        let { itens } = req.body;

        const itensPedido = itens.map(item =>
            ItensPedido.criar({
                produtoId: item.produtoId,
                quantidade: item.quantidade,
                valorItem: item.valorItem
            })
        );
        const pedidoSelecionado = await pedidoRepository.selectPedidoPorId(pedidoId);
        const subTotalNovosItens = ItensPedido.calcularSubTotal(itensPedido);

        const clienteId = pedidoSelecionado[0].ClienteId;
        const status = pedidoSelecionado[0].Status;

        const subTotalAnterior = pedidoSelecionado[0].SubTotal;

        const subTotalItens = Number(subTotalNovosItens) + Number(subTotalAnterior);
        console.log(subTotalAnterior, clienteId, status)
        const pedido = Pedido.editar({ clienteId, subTotalItens, status: status }, pedidoId);
        console.log(pedido, itensPedido)

        const result = await pedidoRepository.adicionarItem(pedido, itensPedido);

        return res.status(200).json({ message: 'Item adicionado com sucesso', result })
    },

    atualizarItem: async (req, res) => {
        let itemId = req.params.itemId;
        let { produtoId, quantidade, valorItem } = req.body;

        const itemSelecionado = await pedidoRepository.selectItemPorId(itemId);
        console.log(itemSelecionado)

        if (itemSelecionado.length == 0) {
            return res.status(404).json({ message: "Item não encontrado" });
        }

        const pedidoId = itemSelecionado[0].PedidoId;
        produtoId = produtoId ?? itemSelecionado[0].produtoId;
        quantidade = quantidade ?? itemSelecionado[0].quantidade;
        valorItem = valorItem ?? itemSelecionado[0].valorItem;


        const itemPedido = ItensPedido.editar({ produtoId, quantidade, valorItem }, itemId)
        console.log(pedidoId)
        const pedidoSelecionado = await pedidoRepository.selectPedidoPorId(pedidoId);

        const clienteId = pedidoSelecionado[0].ClienteId;
        const status = pedidoSelecionado[0].Status;

        const subTotalItens = ItensPedido.calcularSubTotal([itemPedido]);

        console.log({ clienteId, subTotalItens, status: status }, pedidoId)
        const pedido = Pedido.editar({ clienteId, subTotalItens, status: status }, pedidoId);


        const result = await pedidoRepository.updateItensPedidos(pedido, itemPedido);

        return res.status(200).json({ message: 'Item adicionado com sucesso', result })
    },
    deletarItem: async (req, res) => {
        try {
            const id = req.params.id;

            const itemSelecionado = await pedidoRepository.selectItemPorId(id);

            if (itemSelecionado.length === 0) {
                return res.status(404).json({ message: "Item não encontrado" })
            }

            const pedidoId = itemSelecionado[0].PedidoId;

            console.log(itemSelecionado)
            const subTotalDeletado = ItensPedido.calcularSubTotal(itemSelecionado);
            console.log(subTotalDeletado)

            const pedidoSelecionado = await pedidoRepository.selectPedidoPorId(pedidoId);
            const subTotalAnterior = await pedidoSelecionado[0].SubTotal;

            const subTotalItens = subTotalAnterior - subTotalDeletado;

            const clienteId = pedidoSelecionado[0].ClienteId;
            const status = pedidoSelecionado[0].Status;

            const pedido = Pedido.editar({ clienteId, subTotalItens, status: status }, pedidoId)

            const result = await pedidoRepository.deleteItem(id, pedido, pedidoId);

            return res.status(200).json({ message: "Item excluído com sucesso", result })

        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Ocorreu um erro no servidor', errorMessage: error.message });
        }
    },
    atualizarPedido: async (req, res) => {
        try {
            const {id} = req.params;
            const { statusPedido } = req.body;

            if (!id) return res.status(400).json({ message: "Informe o ID" });
            const pedidoSelecionado = await pedidoRepository.selecionarId(id);
            if (!pedidoSelecionado) return res.status(404).json({ message: "Pedido não encontrado" });
            if (!statusPedido) return res.status(400).json({ message: "Altere algum valor" });

            const pedidoInformações = {
                clienteId: pedidoSelecionado[0].ClienteId,
                subTotalItens: pedidoSelecionado[0].SubTotal,
                status: statusPedido
            }

            const pedido = Pedido.editar(pedidoInformações, id);

            const result = await pedidoRepository.updatePedido(pedido);
            
            return res.status(200).json({message: "pedido atualizado", result})
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Ocorreu um erro no servidor', errorMessage: error.message });
        }
    }
};

export default pedidoController;