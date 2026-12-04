import express from 'express';
import * as controller from '../controllers/temaController.js';
import { authAdmin, authPublic } from '../utils/apiKey.js';

const router = express.Router();

router.post('/', authAdmin, controller.criar);
router.get('/', authPublic, controller.buscarTodos);
// antes de "/:id", senão "slug" seria lido como um id
router.get('/slug/:slug', authPublic, controller.buscarPorSlug);
router.get('/:id', authPublic, controller.buscarPorId);
router.put('/:id', authAdmin, controller.atualizar);
router.delete('/:id', authAdmin, controller.deletar);

export default router;
