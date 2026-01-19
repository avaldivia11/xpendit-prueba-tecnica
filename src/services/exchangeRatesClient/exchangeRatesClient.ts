import axios from 'axios'

export async function obtenerTasaCambio(
  moneda: string,
  base: string
): Promise<number> {
  const response = await axios.get(
    `https://openexchangerates.org/api/latest.json`,
    {
      params: { app_id: process.env.API_KEY_OPEN_EXCHANGE_RATES, base }
    }
  )

  const tasa = response.data.rates[moneda]
  if (!tasa) {
    throw new Error(
      `La moneda ${moneda} no está disponible en las tasas de cambio.`
    )
  }

  return tasa
}
