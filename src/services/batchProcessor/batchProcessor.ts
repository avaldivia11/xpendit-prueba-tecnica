import fs from 'fs'
import csv from 'csv-parser'
import { validarGasto } from '../validador/validador'
import { obtenerTasaCambio } from '../exchangeRatesClient/exchangeRatesClient'

export async function procesarLote(
  rutaArchivo: string,
  politica: any
): Promise<void> {
  const resultados: any[] = []
  const gastos: any[] = []
  const tasasCambio: Record<string, number> = {}

  return new Promise((resolve, reject) => {
    fs.createReadStream(rutaArchivo)
      .pipe(csv())
      .on('data', (data) => {
        // Mapea los datos del CSV al formato esperado
        const gasto = {
          id: data.gasto_id,
          monto: parseFloat(data.monto),
          moneda: data.moneda,
          fecha: data.fecha,
          categoria: data.categoria,
          empleado_cost_center: data.empleado_cost_center
        }
        gastos.push(gasto)
      })
      .on('end', async () => {
        try {
          // Detectar duplicados exactos
          const duplicados = detectarDuplicados(gastos)

          // Detectar montos negativos
          const negativos = detectarMontosNegativos(gastos)

          // Agrupar por fecha para optimizar llamadas a la API
          const fechasUnicas = [...new Set(gastos.map((gasto) => gasto.fecha))]
          for (const fecha of fechasUnicas) {
            tasasCambio[fecha] = await obtenerTasaCambio('USD', 'USD') // Simula obtener tasas
          }

          // Validar cada gasto
          for (const gasto of gastos) {
            const resultado = validarGastoConMensajes(gasto, politica)
            resultados.push(resultado)
          }

          // Mostrar resultados
          console.log('Resultados:', JSON.stringify(resultados, null, 2))
          console.log('Duplicados:', JSON.stringify(duplicados, null, 2))
          console.log('Montos negativos:', JSON.stringify(negativos, null, 2))

          resolve()
        } catch (error) {
          reject(error)
        }
      })
  })
}

function detectarDuplicados(gastos: any[]): any[] {
  const duplicados: any[] = []
  const seen = new Set()

  for (const gasto of gastos) {
    const key = `${gasto.monto}-${gasto.moneda}-${gasto.fecha}`
    if (seen.has(key)) {
      duplicados.push(gasto)
    } else {
      seen.add(key)
    }
  }

  return duplicados
}

function detectarMontosNegativos(gastos: any[]): any[] {
  return gastos.filter((gasto) => gasto.monto < 0)
}

function validarGastoConMensajes(gasto: any, politica: any) {
  const resultado = validarGasto(gasto, politica)

  // Ajustar mensajes de alerta
  resultado.alertas = resultado.alertas.map((alerta: any) => {
    switch (alerta.codigo) {
      case 'LIMITE_ANTIGUEDAD':
        return {
          codigo: alerta.codigo,
          mensaje: 'Gasto excede los 30 días. Requiere revisión.'
        }
      case 'POLITICA_CENTRO_COSTO':
        return {
          codigo: alerta.codigo,
          mensaje: `El C.C. '${gasto.empleado_cost_center}' no puede reportar '${gasto.categoria}'.`
        }
      case 'LIMITE_MONTO':
        return {
          codigo: alerta.codigo,
          mensaje: 'El gasto excede el límite permitido.'
        }
      default:
        return alerta
    }
  })

  return resultado
}
