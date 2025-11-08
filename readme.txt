Versiones de tecnologías usadas

- K6 1.3.0

Instrucciones de ejecución

1. Instalar K6
2. Clonar este repositorio:
- git clone https://github.com/kjduy/pruebas-de-carga.git
- cd pruebas-de-carga
3. Ejecutar las pruebas: k6 run src/login-test.js
4. Para guardar los resultados de la prueba: k6 run --out json=reports/results.json src/login-test.js
