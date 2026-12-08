const app = require('../app');

const port = Number.parseInt(process.env.PORT || '3000', 10);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT harus berupa angka antara 1 dan 65535');
}

const server = app.listen(port, () => {
  console.log(`EduAssist API is listening on port ${port}`);
});

server.on('error', (error) => {
  console.error('EduAssist API failed to start:', error.message);
  process.exitCode = 1;
});
