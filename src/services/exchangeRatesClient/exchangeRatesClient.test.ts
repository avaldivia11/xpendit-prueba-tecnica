import axios from 'axios'
import { obtenerTasaCambio } from './exchangeRatesClient'

jest.mock('axios')

describe('obtenerTasaCambio', () => {
  const mockedAxios = axios as jest.Mocked<typeof axios>

  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('debería devolver la tasa de cambio correcta', async () => {
    // Mock de la respuesta de la API
    mockedAxios.get.mockResolvedValueOnce({
      data: {
        rates: {
          USD: 1,
          EUR: 0.85,
          CLP: 800
        }
      }
    })

    const tasaCambio = await obtenerTasaCambio('EUR', 'USD')
    expect(tasaCambio).toBe(0.85)
    expect(mockedAxios.get).toHaveBeenCalledWith(
      'https://openexchangerates.org/api/latest.json',
      {
        params: {
          app_id: process.env.API_KEY_OPEN_EXCHANGE_RATES,
          base: 'USD'
        }
      }
    )
  })

  test('debería manejar errores de la API', async () => {
    // Mock de un error en la API
    mockedAxios.get.mockRejectedValueOnce(new Error('Error en la API'))

    await expect(obtenerTasaCambio('EUR', 'USD')).rejects.toThrow(
      'Error en la API'
    )
    expect(mockedAxios.get).toHaveBeenCalledWith(
      'https://openexchangerates.org/api/latest.json',
      {
        params: {
          app_id: process.env.API_KEY_OPEN_EXCHANGE_RATES,
          base: 'USD'
        }
      }
    )
  })

  test('debería manejar monedas no disponibles en la respuesta', async () => {
    // Mock de una respuesta sin la moneda solicitada
    mockedAxios.get.mockResolvedValueOnce({
      data: {
        rates: {
          USD: 1,
          CLP: 800
        }
      }
    })

    await expect(obtenerTasaCambio('EUR', 'USD')).rejects.toThrow(
      'La moneda EUR no está disponible en las tasas de cambio.'
    )
  })
})
