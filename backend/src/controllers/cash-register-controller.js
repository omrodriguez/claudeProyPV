'use strict';

const cashRegisterModel = require('../models/cash-register-model');
const { roundMoney } = require('../utils/currency');

// POST /api/corte-caja/abrir
// Abre un turno de caja; rechaza si ya hay uno abierto para el usuario (HU-17)
const openShift = async (req, res) => {
  try {
    const { fondoInicial } = req.body;
    const userId = req.user.id;

    // Verificar que no exista ya un turno abierto (RN-HU-17 escenario de error)
    const turnoExistente = await cashRegisterModel.findOpenByUser(userId);
    if (turnoExistente) {
      return res.status(409).json({
        success: false,
        error: 'Ya existe un turno abierto, debe cerrarlo primero',
      });
    }

    const turno = await cashRegisterModel.createShift({ userId, fondoInicial });
    return res.status(201).json({ success: true, data: turno });
  } catch (err) {
    console.error('[cash-register-controller] openShift:', err.message);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
};

// POST /api/corte-caja/:id/cerrar
// Cierra el turno con el arqueo físico; valida faltante con comentario obligatorio (HU-18, RN-06)
const closeShift = async (req, res) => {
  try {
    const { id } = req.params;
    const { totalEfectivoContado, comentarioDiferencia } = req.body;

    const turno = await cashRegisterModel.findById(id);
    if (!turno) {
      return res.status(404).json({ success: false, error: 'Turno de caja no encontrado' });
    }

    if (turno.estado === 'cerrado') {
      return res.status(409).json({ success: false, error: 'El turno ya fue cerrado' });
    }

    // Calcular efectivo esperado: fondo inicial + total de ventas en efectivo
    const totalEfectivoEsperado = roundMoney(
      Number(turno.fondo_inicial) + Number(turno.total_ventas_efectivo)
    );

    const contado = roundMoney(Number(totalEfectivoContado));
    const diferencia = roundMoney(contado - totalEfectivoEsperado);

    // Si hay faltante, el comentario es obligatorio (HU-18 escenario faltante)
    if (diferencia < 0 && (!comentarioDiferencia || comentarioDiferencia.trim() === '')) {
      return res.status(400).json({
        success: false,
        error: 'Se detectó un faltante. Debe ingresar un comentario explicando la diferencia',
      });
    }

    const turnoCerrado = await cashRegisterModel.closeShift(id, {
      totalEfectivoEsperado,
      totalEfectivoContado: contado,
      diferencia,
      comentarioDiferencia: comentarioDiferencia || null,
    });

    return res.status(200).json({ success: true, data: turnoCerrado });
  } catch (err) {
    console.error('[cash-register-controller] closeShift:', err.message);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
};

// GET /api/corte-caja/:id/reporte
// Devuelve el reporte detallado de un turno (HU-19)
const getReport = async (req, res) => {
  try {
    const turno = await cashRegisterModel.findById(req.params.id);
    if (!turno) {
      return res.status(404).json({ success: false, error: 'Turno de caja no encontrado' });
    }

    const reporte = {
      idCorte: turno.id_corte,
      estado: turno.estado,
      fechaApertura: turno.fecha_apertura,
      fechaCierre: turno.fecha_cierre,
      fondoInicial: Number(turno.fondo_inicial),
      desglosePorMetodoPago: {
        efectivo: Number(turno.total_ventas_efectivo),
        tarjeta: Number(turno.total_ventas_tarjeta),
        mixto: Number(turno.total_ventas_mixto),
      },
      totalEfectivoEsperado: turno.total_efectivo_esperado !== null
        ? Number(turno.total_efectivo_esperado)
        : roundMoney(Number(turno.fondo_inicial) + Number(turno.total_ventas_efectivo)),
      totalEfectivoContado: turno.total_efectivo_contado !== null
        ? Number(turno.total_efectivo_contado)
        : null,
      diferencia: turno.diferencia !== null ? Number(turno.diferencia) : null,
      comentarioDiferencia: turno.comentario_diferencia,
    };

    return res.status(200).json({ success: true, data: reporte });
  } catch (err) {
    console.error('[cash-register-controller] getReport:', err.message);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
};

// GET /api/corte-caja?desde=&hasta=
// Lista el historial de turnos con filtro opcional por rango de fechas (HU-20)
const listShifts = async (req, res) => {
  try {
    const { desde, hasta } = req.query;
    const turnos = await cashRegisterModel.listShifts({ desde, hasta });
    return res.status(200).json({ success: true, data: turnos });
  } catch (err) {
    console.error('[cash-register-controller] listShifts:', err.message);
    return res.status(500).json({ success: false, error: 'Error interno del servidor' });
  }
};

module.exports = { openShift, closeShift, getReport, listShifts };
