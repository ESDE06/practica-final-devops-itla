
const { createApp } = require('./app');

const PORT = process.env.PORT || 3000;

async function iniciarServidor() {
  try {
    const app = await createApp();

    app.listen(PORT, () => {
      console.log(`Servidor escuchando en http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('Error al iniciar el servidor:', error);
    process.exit(1);
  }
}

iniciarServidor();
