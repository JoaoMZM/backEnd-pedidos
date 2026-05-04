export class Pedido {
    #id;
    #clienteId;
    #subTotal;
    #status;

    constructor(pClienteId, pSubTotal, pStatus, pId) {
        this.#clienteId = pClienteId;
        this.#subTotal = pSubTotal;
        this.#status = pStatus;
        this.#id = pId;
    }


    get clienteId() { return this.#clienteId; }
    get subTotal() { return this.#subTotal; }
    get status() { return this.#status; }
    get id() { return this.#id; }

    set id(value) {
        this.#validarId(value);
        this.#id = value;
    }
    set clienteId(value) {
        this.#validarClienteId(value);
        this.#clienteId = value;
    }
    set subTotal(value) {
        this.#validarSubTotal(value);
        this.#subTotal = value;
    }
    set status(value) {
        this.#validarStatus(value);
        this.#status = value;
    }

    // Métodos auxiliares
    #validarId(value) {
        if (value !== null && value !== undefined && value < 0) {
            throw new Error("Verifique o ID informado");
        }
    }

    #validarClienteId(value) {
        if (value !== null && value !== undefined && value <= 0) {
            throw new Error("Verifique o ID do cliente informado");
        }
    }

    #validarSubTotal(value) {
        if (!value || value <= 0) {
            throw new Error("Verifique o valor do subtotal informado");
        }
    }

    #validarStatus (value) {
        if (!value || value !== "Aberto" || value !== "Finalizado" || value !== "Pendente") {
            throw new Error ("Status não deve ser diferente de Aberto, Finalizado ou Pendente");
        }
    }

    // Design pattern
    static criar(dados) {
        return new Pedido(dados.clienteId, dados.subTotalItens, dados.status, null);
    }

    static editar(dados, id) {
        return new Pedido(dados.clienteId, dados.subTotalItens, dados.status, id);
    }
}