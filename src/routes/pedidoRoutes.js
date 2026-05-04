import { Router } from 'express';
import pedidoController from '../controllers/pedidoController.js';
const pedidoRoutes = Router();

pedidoRoutes.post('/', pedidoController.criar);
pedidoRoutes.post('/item/:id', pedidoController.criarItem);
pedidoRoutes.put('/item/:itemId', pedidoController.atualizarItem)
pedidoRoutes.delete('/item/:id', pedidoController.deletarItem)

export default pedidoRoutes;