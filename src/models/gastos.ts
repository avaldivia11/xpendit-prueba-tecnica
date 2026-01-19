export interface Gasto {
  id: string
  monto: number
  moneda: string
  fecha: string
  categoria: string
  empleado_cost_center: string // Added this property
}
