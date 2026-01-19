import { procesarLote } from './batchProcessor'
import fs from 'fs'
import path from 'path'
import { Readable } from 'stream'

jest.mock('../exchangeRatesClient/exchangeRatesClient', () => ({
  obtenerTasaCambio: jest.fn().mockResolvedValue(1)
}))

jest.mock('fs', () => ({
  ...jest.requireActual('fs'),
  createReadStream: jest.fn()
}))

jest.mock('csv-parser', () => {
  return jest.fn(() => ({
    on: jest.fn(function (event, callback) {
      if (event === 'data') {
        callback({
          gasto_id: 'g_001',
          empleado_id: 'e_002',
          empleado_nombre: 'Bruno',
          empleado_apellido: 'Soto',
          empleado_cost_center: 'sales_team',
          categoria: 'food',
          monto: '50',
          moneda: 'USD',
          fecha: '2025-10-20'
        })
      }

      if (event === 'end') {
        callback()
      }

      return this
    })
  }))
})

const politicaValida = {
  limite_antiguedad: {
    pendiente_dias: 30,
    rechazado_dias: 60
  },
  limites_por_categoria: {
    food: 100,
    software: 500
  },
  reglas_centro_costo: [
    {
      centro_costo: 'sales_team',
      categorias_permitidas: ['food']
    }
  ]
}

describe('procesarLote', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('procesa correctamente un archivo CSV válido', async () => {
    const fakeStream = new Readable({ read() {} }) as any

    fakeStream.pipe = jest.fn().mockReturnThis()
    fakeStream.on = jest.fn(function (event, callback) {
      if (event === 'data') {
        callback({
          gasto_id: 'g_001',
          empleado_cost_center: 'sales_team',
          categoria: 'food',
          monto: '50',
          moneda: 'USD',
          fecha: '2025-10-20'
        })
      }
      if (event === 'end') callback()
      return this
    })
    ;(fs.createReadStream as jest.Mock).mockReturnValue(fakeStream)

    const ruta = path.resolve(__dirname, '../data/fake.csv')
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation()

    await procesarLote(ruta, politicaValida)

    expect(consoleSpy).toHaveBeenCalledWith('Resultados:', expect.any(String))

    expect(consoleSpy).toHaveBeenCalledWith('Duplicados:', expect.any(String))

    expect(consoleSpy).toHaveBeenCalledWith(
      'Montos negativos:',
      expect.any(String)
    )

    consoleSpy.mockRestore()
  })

  test('detecta gastos duplicados', async () => {
    const fakeStream = new Readable({ read() {} }) as any

    fakeStream.pipe = jest.fn().mockReturnThis()
    fakeStream.on = jest.fn(function (event, callback) {
      if (event === 'data') {
        callback({
          gasto_id: 'g_001',
          empleado_cost_center: 'sales_team',
          categoria: 'food',
          monto: '50',
          moneda: 'USD',
          fecha: '2025-10-20'
        })
        callback({
          gasto_id: 'g_002',
          empleado_cost_center: 'sales_team',
          categoria: 'food',
          monto: '50',
          moneda: 'USD',
          fecha: '2025-10-20'
        })
      }
      if (event === 'end') callback()
      return this
    })
    ;(fs.createReadStream as jest.Mock).mockReturnValue(fakeStream)

    const consoleSpy = jest.spyOn(console, 'log').mockImplementation()

    await procesarLote('fake.csv', politicaValida)

    const duplicadosLog = consoleSpy.mock.calls.find(
      (call) => call[0] === 'Duplicados:'
    )

    expect(duplicadosLog).toBeTruthy()
    expect(duplicadosLog?.[1]).toContain('50')

    consoleSpy.mockRestore()
  })

  test('detecta montos negativos', async () => {
    const fakeStream = new Readable({ read() {} }) as any

    fakeStream.pipe = jest.fn().mockReturnThis()
    fakeStream.on = jest.fn(function (event, callback) {
      if (event === 'data') {
        callback({
          gasto_id: 'g_003',
          empleado_cost_center: 'finance',
          categoria: 'software',
          monto: '-200',
          moneda: 'USD',
          fecha: '2025-10-20'
        })
      }
      if (event === 'end') callback()
      return this
    })
    ;(fs.createReadStream as jest.Mock).mockReturnValue(fakeStream)

    const consoleSpy = jest.spyOn(console, 'log').mockImplementation()

    await procesarLote('fake.csv', politicaValida)

    const negativosLog = consoleSpy.mock.calls.find(
      (call) => call[0] === 'Montos negativos:'
    )

    expect(negativosLog?.[1]).toContain('-200')

    consoleSpy.mockRestore()
  })

  test('lanza error si falla lectura del archivo', async () => {
    ;(fs.createReadStream as jest.Mock).mockImplementation(() => {
      throw new Error('Error al leer archivo')
    })

    await expect(procesarLote('fake.csv', politicaValida)).rejects.toThrow(
      'Error al leer archivo'
    )
  })
})
