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
            console.log(clienteId, subTotalItens, Status.ABERTO)
            const pedido = Pedido.criar({ clienteId, subTotalItens, status: Status.ABERTO })

            console.log(pedido, itensPedido)
            const result = await pedidoRepository.criar(pedido, itensPedido);

            return res.status(201).json({ result });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Ocorreu um erro no servidor', errorMessage: error.message });
        }
    },
    atualizar: async (req, res) => {
        try {
            const id = Number(req.query.id);
            let { nome, cpf, cep, telefone, numero } = req.body;

            cep = limparNumero(cep);
            const endereco = await buscarCep(cep);

            const clienteSelecionado = await clienteRepository.selecionarId(id);

            if (clienteSelecionado.length == 0) {
                return res.status(404).json({ message: "Categoria não encontrada" })
            }

            const logradouro = endereco.logradouro;
            const complemento = endereco.complemento ?? null;
            const bairro = endereco.bairro;
            const localidade = endereco.localidade;
            const uf = endereco.uf;
            const estado = endereco.estado;
            const regiao = endereco.regiao;

            cpf = limparNumero(cpf);
            telefone = limparNumero(telefone);

            const clienteObj = Cliente.editar({ nome, cpf, cep }, id);
            const telefoneObj = Telefone.criar({ telefone });
            const enderecoObj = Endereco.criar({ numero, logradouro, complemento, bairro, localidade, uf, estado, regiao });

            const resultCli = await clienteRepository.editar(id, clienteObj, telefoneObj, enderecoObj);

            return res.status(200).json({ resultCli });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Ocorreu um erro no servidor', errorMessage: error.message });
        }
    },
    deletar: async (req, res) => {
        try {
            const id = Number(req.params.id);

            const resultCli = await clienteRepository.deletar(id);
            res.status(200).json({ resultCli });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Ocorreu um erro no servidor', errorMessage: error.message });
        }
    },
    selecionar: async (req, res) => {
        try {
            const id = Number(req.query.id);
            let resultCli = await clienteRepository.selecionar();
            if (id) {
                resultCli = await clienteRepository.selecionarId(id);
            }
            res.status(200).json({ resultCli });
        } catch (error) {
            console.error(error);
            res.status(500).json({ message: 'Ocorreu um erro no servidor', errorMessage: error.message });
        }
    }
};

export default pedidoController;