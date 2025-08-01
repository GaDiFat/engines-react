from flask import Flask, send_from_directory, jsonify, request
from flask_cors import CORS
from funpy import *

app = Flask(__name__, static_folder='build', static_url_path='')
CORS(app)

@app.route('/')
def serve():
    return send_from_directory(app.static_folder, 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    return send_from_directory(app.static_folder, path)

# Definir tus rutas de API aquí
@app.route('/train', methods=['POST'])
def train_model():
    print("Solicitud recibida en /train")  # Log para verificar si la ruta está siendo llamada
    data = request.get_json()
    rmse = train_model_data(data)
    # Tu lógica para entrenar el modelo
    return jsonify({"message": "Modelo entrenado exitosamente", "received_data": data, "rmse": rmse})

@app.route('/test', methods=['POST'])
def test_model():
    print("Solicitud recibida en /test")  # Log para verificar si la ruta está siendo llamada
    data = request.get_json()
    dict_max=test_model_data(data)
    return jsonify(dict_max)

if __name__ == '__main__':
    app.run(debug=True)
