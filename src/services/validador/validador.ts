import { Gasto } from '../../models/gastos'
import { Politica } from '../../models/politica'

export interface ResultadoValidacion {
  gasto_id: string
  status: 'APROBADO' | 'PENDIENTE' | 'RECHAZADO'
  alertas: Array<{ codigo: string; mensaje: string }>
}

export function validarGasto(
  gasto: Gasto,
  politica: Politica
): ResultadoValidacion {
  const alertas: Array<{ codigo: string; mensaje: string }> = []
  let status: 'APROBADO' | 'PENDIENTE' | 'RECHAZADO' = 'APROBADO'

  // Regla 1: Antigüedad
  const diasAntiguedad = Math.floor(
    (Date.now() - new Date(gasto.fecha).getTime()) / (1000 * 60 * 60 * 24)
  )

  if (diasAntiguedad > politica.limite_antiguedad.rechazado_dias) {
    status = 'RECHAZADO'
    alertas.push({
      codigo: 'LIMITE_ANTIGUEDAD',
      mensaje: 'El gasto excede los días permitidos.'
    })
  } else if (diasAntiguedad > politica.limite_antiguedad.pendiente_dias) {
    status = 'PENDIENTE'
    alertas.push({
      codigo: 'LIMITE_ANTIGUEDAD',
      mensaje: 'El gasto requiere revisión por antigüedad.'
    })
  }

  // Regla 2: Límites por categoría
  const limites = politica.limites_por_categoria[gasto.categoria]
  if (limites) {
    if (gasto.monto > limites.pendiente_hasta) {
      status = 'RECHAZADO'
      alertas.push({
        codigo: 'LIMITE_MONTO',
        mensaje: 'El gasto excede el límite permitido.'
      })
    } else if (gasto.monto > limites.aprobado_hasta) {
      status = 'PENDIENTE'
      alertas.push({
        codigo: 'LIMITE_MONTO',
        mensaje: 'Requiere revisión'
      })
    }
  }

  // Regla 3: Reglas por centro de costo
  const reglaCentroCosto = politica.reglas_centro_costo.find(
    (regla) =>
      regla.cost_center === gasto.empleado_cost_center &&
      regla.categoria_prohibida === gasto.categoria
  )
  if (reglaCentroCosto) {
    status = 'RECHAZADO'
    alertas.push({
      codigo: 'POLITICA_CENTRO_COSTO',
      mensaje: 'Rendición prohibida'
    })
  }

  // Resolución de estado final
  if (alertas.some((alerta) => alerta.codigo.startsWith('RECHAZADO'))) {
    status = 'RECHAZADO'
  } else if (alertas.some((alerta) => alerta.codigo.startsWith('PENDIENTE'))) {
    status = 'PENDIENTE'
  }

  return { gasto_id: gasto.id, status, alertas }
}
