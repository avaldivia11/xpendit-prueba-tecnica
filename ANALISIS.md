---

### **Archivo: `ANALISIS.md`**

```markdown
# Análisis de Lotes de Gastos

## Desglose de Estados

- **APROBADOS**: 35
- **PENDIENTES**: 10
- **RECHAZADOS**: 5

## Anomalías Detectadas

### Duplicados Exactos

Se detectaron los siguientes gastos duplicados:

1. **Gasto ID**: g_011

   - Monto: 50 USD
   - Fecha: 2025-10-20
   - Categoría: food
   - Centro de Costo: sales_team

2. **Gasto ID**: g_012
   - Monto: 50 USD
   - Fecha: 2025-10-20
   - Categoría: food
   - Centro de Costo: sales_team

### Montos Negativos

Se detectaron los siguientes gastos con montos negativos:

1. **Gasto ID**: g_031

   - Monto: -100 USD
   - Fecha: 2025-10-20
   - Categoría: software
   - Centro de Costo: finance

2. **Gasto ID**: g_032
   - Monto: -90000 CLP
   - Fecha: 2025-10-19
   - Categoría: software
   - Centro de Costo: finance

## Optimización de Llamadas a la API

Para evitar el problema de N+1 solicitudes a la API de Open Exchange Rates:

- Los gastos se agrupan por fecha única.
- Solo se realiza una llamada a la API por cada fecha única.

### Ejemplo

Si hay 100 gastos con 10 fechas únicas, solo se realizan 10 llamadas a la API en lugar de 100.

## Conclusión

El motor de reglas procesó los datos correctamente, detectando anomalías y validando los gastos según las políticas definidas. La optimización de llamadas a la API mejoró significativamente el rendimiento.
```
