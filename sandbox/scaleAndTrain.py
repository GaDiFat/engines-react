import json
import pandas as pd
import tensorflow as tf
import os
import pandas as pd
import numpy as np
from tensorflow.keras.preprocessing.sequence import TimeseriesGenerator
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense, Conv2D, Flatten
from tensorflow.keras.callbacks import ModelCheckpoint
from tensorflow.keras.losses import MeanSquaredError
from tensorflow.keras.metrics import RootMeanSquaredError
from tensorflow.keras.optimizers import Adam
import random
from sklearn.preprocessing import MinMaxScaler
from sklearn import metrics
import joblib
import time

# content=json.load(open("testexample.json","r"))

# df = pd.read_json("testexample.json")

data = json.load(open('testexample.json','r'))

def ts_idlist(df, idlist, window):
    X = []
    y = []
    feature_cols = df.columns.to_list()
    feature_cols.remove('ID')
    feature_cols.remove('RUL')
    df_ts = pd.DataFrame(columns=feature_cols)
    for i in idlist:
        df_ID = df[df['ID'] == i]
        if len(df_ID) > window:  # Check if there are enough data points
            df_ID = df_ID.drop(columns=['ID'])
            features = df_ID[feature_cols].to_numpy()
            target = df_ID[['RUL']].to_numpy()
            ts_generator = TimeseriesGenerator(features, target, length=window, sampling_rate=1, batch_size=1)
            for j in range(len(ts_generator)):
                x_temp, y_temp = ts_generator[j]
                X.append(x_temp.reshape(x_temp.shape[1], x_temp.shape[2], 1))
                y.append(y_temp)
            df_ID = df_ID.iloc[window:, :]
            df_ID['ID'] = i
            df_ts = pd.concat([df_ts, df_ID])
    df_ts['RUL'] = y
    X = np.array(X)
    y = np.array(y)
    return (X, y, df_ts)



def get_ts(df,window):
    scaler = MinMaxScaler()
    cols_to_scale=df.columns.tolist()
    cols_to_scale.remove('ID')
    df[cols_to_scale] = pd.DataFrame(scaler.fit_transform(df[cols_to_scale].values), columns=cols_to_scale, index=df.index)
    ID=np.unique(df['ID'])
    
    X_train,y_train,df_ts=ts_idlist(df,ID,window)

    return(X_train,y_train,scaler,cols_to_scale)

def train_model_data(data):
    df = pd.read_json(json.dumps(data))
    window=25
    X_train,y_train,scaler,cols_to_scale=get_ts(df,window)
    
    
    feature_n=X_train.shape[2]
    model=Sequential()
    
    model.add(Conv2D(filters=64, kernel_size=3, activation='relu', input_shape=(window,feature_n,1)))
    model.add(Conv2D(filters=32, kernel_size=3, activation='relu'))
    model.add(Flatten())
    model.add(Dense(1, activation='linear'))
    
    model.compile(loss=MeanSquaredError(), optimizer='adam', metrics=[RootMeanSquaredError()])
    
    history=model.fit(X_train,y_train,steps_per_epoch=5,epochs=15,shuffle=False,verbose=0)
    
    model.save('model.keras')
    # loaded_model = tf.keras.models.load_model("model.keras")
    joblib.dump(scaler, 'scaler.save')
    # scaler = joblib.load('scaler.save')
    return(history.history['root_mean_squared_error'])

def test_model_data(data):
    window=25
    
    model = tf.keras.models.load_model("model.keras")
    scaler = joblib.load('scaler.save')
    
    df = pd.read_json(json.dumps(data))
    
    df['RUL']=np.nan
    
    cols_to_scale=df.columns.to_list()
    cols_to_scale.remove('ID')
    
    df[cols_to_scale] = pd.DataFrame(scaler.transform(df[cols_to_scale].values), columns=cols_to_scale, index=df.index)
    
    ID_list=np.unique(df['ID'][df['ID'].apply(lambda x:len(x)>0)])
    
    X,y,df_ts=ts_idlist(df,ID_list,window)
    test_predictions = model.predict(X).flatten()
    df_ts['RUL']=test_predictions.tolist()
    df_ts[cols_to_scale] = pd.DataFrame(scaler.inverse_transform(df_ts[cols_to_scale].values), columns=cols_to_scale, index=df_ts.index)
    
    ID_list=np.unique(df_ts['ID'][df['ID'].apply(lambda x:len(x)>0)])
    
    index_list=[]
    
    for i in ID_list:
        index_list.append(df_ts[(df_ts['ID']==i) & (df_ts['Cycle']==max(df_ts['Cycle'][df_ts['ID']==i]))].index[0])
        
    df_max = df_ts[df_ts.index.isin(index_list)]
    
    dict_max={}
    for col in df_max.columns:
        dict_max[col]=df_max[col].tolist()
    return(dict_max)

dict_max=test_model_data(data)