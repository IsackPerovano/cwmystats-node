import { useState } from 'react'
import './App.css'

const App = () => {

  const [dado, setDado] = useState(String);
  const [dadoBack, setDadoBack] = useState();
  

  const handClick = () => {
      Enviar();
  }
 

  const Enviar = async () => {
  try{
    const req = await fetch('http://localhost:3000/pesquisar', {
      method: "POST",
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({ username: dado }),
    });

    if(!req.ok){
      const textError = await req.text();
      console.error('Erro no servidor (${req.status})', textError);
    }

    const data = await req.json();
    setDadoBack(data.message);
  
  }catch(error){
    console.log('Erro ao se comunicar como server', error);
    }
  }
  return (
      <div className="flex m-3">
        <h3 className="m-3">insira seu Username</h3>
        <input  className="border-2 w-[300px] p-1" type="text" value={dado} onChange={e => setDado(e.target.value)}
        />
        <input onClick={handClick} className="bg-blue-300 border-2 rounded-2xl ml-2" type="button" value="pesquisar" />

        <h5 className='m-2 flex flex-col'>{dadoBack}</h5>


      </div>
    )
}

export default App 

