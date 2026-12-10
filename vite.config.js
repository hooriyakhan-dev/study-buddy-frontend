// forwards /api calls to the Python backend
export default { esbuild: { jsx: 'automatic' }, server: { proxy: { '/api': 'http://127.0.0.1:8000' } } }
