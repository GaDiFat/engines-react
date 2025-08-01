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

# data = json.load(open('testexample.json','r'))

def ts_idlist(df,idlist,window):
    X=[]
    y=[]
    feature_cols=df.columns.to_list()
    feature_cols.remove('ID')
    feature_cols.remove('RUL')
    for i in idlist:
        if len(i)>0:
            df_ID = df[df['ID']==i]
            df_ID = df_ID.drop(columns=['ID'])
            features = df_ID[feature_cols].to_numpy()
            target = df_ID[['RUL']].to_numpy()
            ts_generator = TimeseriesGenerator(features,target,length=window,sampling_rate=1,batch_size=1)
            for j in range(len(ts_generator)):
                x_temp, y_temp = ts_generator[j]
                # X.append(x_temp[0])
                # y.append(y_temp[0][0])
                X.append(x_temp.reshape(x_temp.shape[1],x_temp.shape[2],1))
                y.append(y_temp)
    X=np.array(X)
    y=np.array(y)
    return(X,y)

# def get_ts(df,window):
#     scale_train = MinMaxScaler()
#     cols_to_scale=df.columns.tolist()
#     cols_to_scale.remove('ID')
#     df[cols_to_scale] = pd.DataFrame(scale_train.fit_transform(df[cols_to_scale].values), columns=cols_to_scale, index=df.index)
#     ID=np.unique(df['ID'])
#     n=10
#     k, m = divmod(len(ID), n)
#     chunks=[ID[i*k+min(i, m):(i+1)*k+min(i+1, m)] for i in range(n)]
#     ID_validation=chunks[-1].tolist()
#     ID_train=[i for i in ID if i not in ID_validation]
#     X_validation,y_validation=ts_idlist(df,ID_validation,window)
#     X_train,y_train=ts_idlist(df,ID_train,window)

#     return(X_train,y_train,X_validation,y_validation,scale_train,cols_to_scale)

def get_ts(df,window):
    scaler = MinMaxScaler()
    cols_to_scale=df.columns.tolist()
    cols_to_scale.remove('ID')
    df[cols_to_scale] = pd.DataFrame(scaler.fit_transform(df[cols_to_scale].values), columns=cols_to_scale, index=df.index)
    ID=np.unique(df['ID'])
    
    X_train,y_train=ts_idlist(df,ID,window)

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
    
    model.compile(loss=MeanSquaredError(), optimizer='adam', metrics=[MeanSquaredError()])
    
    history=model.fit(X_train,y_train,steps_per_epoch=5,epochs=15,shuffle=False,verbose=0)
    
    model.save('model.keras')
    # loaded_model = tf.keras.models.load_model("model.keras")
    joblib.dump(scaler, 'scaler.save')
    # scaler = joblib.load('scaler.save')
    return(history.history['mean_squared_error'])