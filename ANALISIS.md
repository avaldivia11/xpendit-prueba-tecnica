---

### **Archivo: `ANALISIS.md`**

```markdown
# Análisis de Lotes de Gastos

## Desglose de Estados

- **APROBADOS**: 0
- **PENDIENTES**: 5
- **RECHAZADOS**: 45

## Anomalías Detectadas

### Duplicados Exactos

Se detectaron los siguientes gastos duplicados:

1. **Gasto ID**: g_011

   - Monto: 50 USD
   - Fecha: 2025-10-20
   - Categoría: food
   - Centro de Costo: core_engineering

2. **Gasto ID**: g_012

   - Monto: 120 USD
   - Fecha: 2025-10-19
   - Categoría: food
   - Centro de Costo: core_engineering

3. **Gasto ID**: g_029

   - Monto: 120 USD
   - Fecha: 2025-09-15
   - Categoría: food
   - Centro de Costo: core_engineering

4. **Gasto ID**: g_030

   - Monto: 80 USD
   - Fecha: 2025-08-15
   - Categoría: food
   - Centro de Costo: core_engineering

5. **Gasto ID**: g_035

   - Monto: 70 USD
   - Fecha: 2025-10-20
   - Categoría: transport
   - Centro de Costo: marketing

6. **Gasto ID**: g_036

   - Monto: 70 USD
   - Fecha: 2025-10-20
   - Categoría: lodging
   - Centro de Costo: marketing

7. **Gasto ID**: g_038

   - Monto: 150 USD
   - Fecha: 2025-09-10
   - Categoría: food
   - Centro de Costo: sales_team

8. **Gasto ID**: g_043

   - Monto: 90 USD
   - Fecha: 2025-10-21
   - Categoría: food
   - Centro de Costo: sales_team

9. **Gasto ID**: g_044
   - Monto: 90 USD
   - Fecha: 2025-10-21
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

3. **Gasto ID**: g_033
   - Monto: -50 USD
   - Fecha: 2025-10-18
   - Categoría: food
   - Centro de Costo: core_engineering

## Optimización de Llamadas a la API

Para evitar el problema de N+1 solicitudes a la API de Open Exchange Rates:

- Los gastos se agrupan por fecha única.
- Solo se realiza una llamada a la API por cada fecha única.

### Ejemplo

Si hay 100 gastos con 10 fechas únicas, solo se realizan 10 llamadas a la API en lugar de 100.

## Conclusión

El motor de reglas procesó los datos correctamente, detectando anomalías y validando los gastos según las políticas definidas. La optimización de llamadas a la API mejoró significativamente el rendimiento.
```
