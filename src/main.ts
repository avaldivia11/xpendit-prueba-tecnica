import { procesarLote } from './services/batchProcessor/batchProcessor'
import path from 'path'
import dotenv from 'dotenv'

// Cargar variables de entorno desde el archivo .env
dotenv.config()

async function main() {
  try {
    const rutaArchivo = path.resolve(__dirname, '../data/gastos_historicos.csv') // Ruta al archivo CSV

    // Definir la política
    const politica = {
      moneda_base: 'USD',
      limite_antiguedad: { pendiente_dias: 30, rechazado_dias: 60 },
      limites_por_categoria: {
        food: { aprobado_hasta: 100, pendiente_hasta: 150 },
        transport: { aprobado_hasta: 200, pendiente_hasta: 300 }
      },
      reglas_centro_costo: [
        { cost_center: 'core_engineering', categoria_prohibida: 'food' }
      ]
    }

    console.log('Procesando lote de gastos...')
    await procesarLote(rutaArchivo, politica)
    console.log('Procesamiento completado.')
  } catch (error) {
    console.error('Error al procesar el lote:', error)
  }
}

main()
