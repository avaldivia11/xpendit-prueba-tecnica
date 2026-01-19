import { validarGasto } from './validador'
import { Gasto } from '../../models/gastos'
import { Politica } from '../../models/politica'

describe('validarGasto', () => {
  const politica: Politica = {
    moneda_base: 'USD',
    limite_antiguedad: {
      pendiente_dias: 60,
      rechazado_dias: 90
    },
    limites_por_categoria: {
      food: {
        aprobado_hasta: 50,
        pendiente_hasta: 100
      }
    },
    reglas_centro_costo: [
      {
        cost_center: 'sales',
        categoria_prohibida: 'tech'
      }
    ]
  }

  test('debería aprobar un gasto válido', () => {
    const gasto: Gasto = {
      id: 'g1',
      monto: 40,
      moneda: 'USD',
      fecha: new Date().toISOString(),
      categoria: 'food',
      empleado_cost_center: 'marketing'
    }

    const resultado = validarGasto(gasto, politica)

    expect(resultado.status).toBe('APROBADO')
    expect(resultado.alertas).toHaveLength(0)
  })

  test('debería marcar como pendiente por antigüedad', () => {
    const fechaAntigua = new Date()
    fechaAntigua.setDate(fechaAntigua.getDate() - 70)

    const gasto: Gasto = {
      id: 'g2',
      monto: 40,
      moneda: 'USD',
      fecha: fechaAntigua.toISOString(),
      categoria: 'food',
      empleado_cost_center: 'marketing'
    }

    const resultado = validarGasto(gasto, politica)

    expect(resultado.status).toBe('PENDIENTE')
    expect(resultado.alertas[0].codigo).toBe('LIMITE_ANTIGUEDAD')
  })

  test('debería rechazar un gasto por monto', () => {
    const gasto: Gasto = {
      id: 'g3',
      monto: 120,
      moneda: 'USD',
      fecha: new Date().toISOString(),
      categoria: 'food',
      empleado_cost_center: 'marketing'
    }

    const resultado = validarGasto(gasto, politica)

    expect(resultado.status).toBe('RECHAZADO')
    expect(resultado.alertas.some((a) => a.codigo === 'LIMITE_MONTO')).toBe(
      true
    )
  })

  test('debería rechazar un gasto por política de centro de costo', () => {
    const gasto: Gasto = {
      id: 'g4',
      monto: 20,
      moneda: 'USD',
      fecha: new Date().toISOString(),
      categoria: 'tech',
      empleado_cost_center: 'sales'
    }

    const resultado = validarGasto(gasto, politica)

    expect(resultado.status).toBe('RECHAZADO')
    expect(
      resultado.alertas.some((a) => a.codigo === 'POLITICA_CENTRO_COSTO')
    ).toBe(true)
  })
})
