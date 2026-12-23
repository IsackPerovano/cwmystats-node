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
      <div className="bg-[#16171b] h-screen">
  
  
        <div className='flex justify-center '>

          <div className='pt-20'>
            <input  className="border rounded-2xl border-[#96969E] w-[700px] h-[50px] pl-10 text-white" type="text" value={dado} onChange={e => setDado(e.target.value)}
            />
            <input onClick={handClick} className="bg-[#B1361E]  p-3 rounded-2xl text-white ml-5 font-bold text-[18px]" type="button" value="Search" />

            <h5 className='m-2 flex flex-col'>{dadoBack}</h5>
          </div>

          <div>
            
          </div>

        </div>


      </div>
    )
}

export default App 