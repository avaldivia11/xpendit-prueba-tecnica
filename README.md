# 📄 Procesador de Gastos --- Prueba Técnica

## 📌 Descripción

Proyecto que procesa gastos corporativos desde CSV aplicando
validaciones de negocio configurables.

## 🛠️ Tecnologías

Node.js, TypeScript, Jest, csv-parser

## Requisitos

- **Node.js** (v16 o superior)
- **npm** (v8 o superior)

## Instalación

1. Clona este repositorio:
   ```bash
   git clone git@github.com:avaldivia11/xpendit-prueba-tecnica.git
   cd Xpendit
   ```

## ▶️ Instalación

```bash
npm install
```

## ▶️ Configurar .Env

```bash
API_KEY_OPEN_EXCHANGE_RATES="2a9b28be4f4546e3b459151a07c9ae73"
```

## ▶️ Ejecución

```bash
npm run start
```

## 🧪 Tests

```bash
npm run test
```

## Estructura del Proyecto

- validador: Contiene la lógica de validación de gastos.
- exchangeRatesClient: Cliente para la API de Open Exchange Rates.
- batchProcessor: Procesador de lotes para analizar datos de gastos.
- data/gastos_historicos.csv: Archivo de datos de ejemplo.

## Funcionalidades

- Validación de Gastos:
  Verifica si los gastos cumplen con las políticas definidas.
  Devuelve estados: APROBADO, PENDIENTE o RECHAZADO.

- Integración con la API de Open Exchange Rates:
  Convierte los montos de los gastos a la moneda base definida en la política.

- Detección de Anomalías:
  Duplicados Exactos: Gastos con el mismo monto, moneda y fecha.
  Montos Negativos: Gastos con valores negativos.

## ⚖️ Ejemplo de Política

```ts
const politica = {
  moneda_base: 'USD',
  limite_antiguedad: {
    pendiente_dias: 30,
    rechazado_dias: 60
  },
  limites_por_categoria: {
    food: {
      aprobado_hasta: 100,
      pendiente_hasta: 150
    },
    transport: {
      aprobado_hasta: 200,
      pendiente_hasta: 300
    }
  },
  reglas_centro_costo: [
    {
      cost_center: 'core_engineering',
      categoria_prohibida: 'food'
    }
  ]
}
```

## Optimización de Llamadas a la API

Para evitar el problema de N+1 solicitudes a la API de Open Exchange Rates:

- Los gastos se agrupan por fecha única.
- Solo se realiza una llamada a la API por cada fecha única.

Ejemplo
Si hay 100 gastos con 10 fechas únicas, solo se realizan 10 llamadas a la API en lugar de 100.

## Autor:

Andres Valdivia
valdiviapericao.av@gmail.com
[LinkedIn](https://www.linkedin.com/in/andresvaldivia11/)
