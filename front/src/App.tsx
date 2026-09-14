
import './App.css'

const App = () => {

  const Enviar = async () => {

   const req = fetch('../back/dados.js', {
    method: "POST",
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify('username'),
   })
  }

  const handClick = () => {
    Enviar();
  }

  return (
      <div className="flex m-3">
        <h3 className="m-3">insira seu Username</h3>
        <input className="border-2 w-[300px] p-1" type="text" name="username"/>
        <input onClick={handClick} className="bg-blue-300 border-2 rounded-2xl ml-2" type="button" value="pesquisar" />
      </div>
  )
}

export default App 

