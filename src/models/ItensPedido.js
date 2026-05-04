export class ItensPedido {
    #id;
    #produtoId;
    #quantidade;
    #valorItem;

    constructor(pProdutoId, pQuantidade, pValorItem, pId) {
        this.#produtoId = pProdutoId;
        this.#quantidade = pQuantidade;
        this.#valorItem = pValorItem;
        this.#id = pId;
    }

    // Getters
    get id() { return this.#id; }
    get produtoId() { return this.#produtoId; }
    get quantidade() { return this.#quantidade; }
    get valorItem() { return this.#valorItem; }

    // Setters
    set id(value) {
        this.#validarId(value);
        this.#id = value;
    }
    set produtoId(value) {
        this.#validarprodutoId(value);
        this.#produtoId = value;
    }
    set quantidade(value) {
        this.#validarquantidade(value);
        this.#quantidade = value;
    }
    set valorItem(value) {
        this.#validarvalorItem(value);
        this.#valorItem = value;
    }

    // Métodos auxiliares
    #validarId(value) {
        if (value !== null && value !== undefined && value <= 0) {
            throw new Error("Verifique o ID informado"); 
        }
    }

    #validarprodutoId(value) {
        if (!value || value <= 0) {
            throw new Error("Verifique o ID do produto informado");
        }
    }

    #validarquantidade(value) {
        if (!value || value <= 0) {
            throw new Error("Não foi possível obter a quantidade");
        }
    }

    #validarvalorItem(value) {
        if (!value || value <= 0) {
            throw new Error("Informe um valor para o item");
        }
    }

    static calcularSubTotal(itens){
        return itens.reduce(
            (total, item) => total + (item.valorItem * item.quantidade), 0
        );
    }

    // Design Pattern
    static criar(dados) {
        return new ItensPedido(dados.produtoId, dados.quantidade, dados.valorItem, null);
    }

    static editar(dados, id) {
        return new ItensPedido(dados.produtoId, dados.quantidade, dados.valorItem, id);
    }
}