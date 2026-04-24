from fastapi.staticfiles import StaticFiles
from fastapi import FastAPI
import torch
import re
import torch.nn as nn
import numpy

app = FastAPI()


vocab = [" ", "a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l", "m", "n", "o", "p", "q", "r", "s", "t", "u", "v", "w", "x", "y", "z"]

vocab_dict = {}
for i,char in enumerate(vocab):
    vocab_dict[char] = i

def normalize(text):
    text = text.lower()
    new_text = ""
    for char in text:
        if char in vocab:
            new_text = new_text + char
        else:
            new_text = new_text + " "
    new_text = re.sub(r'\s+', ' ', new_text)
    return new_text

embedding = nn.Embedding(27,2)

@app.get("/vocab")
def get_vocab():
    return vocab_dict

@app.get('/encode')
def get_encoding(text: str):
    encoding = []
    for char in normalize(text):
        encoding.append(vocab_dict[char])
    return encoding

@app.get('/embed')
def embed():
    result = {}
    for id in range(27):
        vector = embedding.weight[id]
        result[id] = vector.tolist()
    return result

app.mount("/", StaticFiles(directory="Static", html=True), name="static")