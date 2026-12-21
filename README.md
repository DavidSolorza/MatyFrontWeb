# MatyFrontWeb — Panel Web de Cuidadora

Aplicación web exclusiva para el rol **CUIDADORA** de **MonitoreoMaty**, construida con **React + Vite + Tailwind CSS + TypeScript**.

## Vistas incluidas
1. **Hoy:** Resumen de tomas programadas con botón rápido **"Ya se la di"** y alertas de stock (`ROJO` / `AMARILLO`).
2. **Medicamentos:** Pastillero, inventario con semáforo y registro de horarios.
3. **Fórmulas PNG:** Bóveda filtrable por categoría con descarga protegida por Blob y visor con zoom.
4. **Citas y Reclamos:** Gestión cronológica de citas médicas y reclamos de farmacia.
5. **Consulta Médica:** Porcentaje de cumplimiento de tomas y notas rápidas de evolución.

## Ejecución local
```bash
npm install
npm run dev
```
Por defecto hace proxy de `/api` hacia `http://localhost:3000` (configurable con `VITE_API_URL`).

## Compilación de producción
```bash
npm run build
```
