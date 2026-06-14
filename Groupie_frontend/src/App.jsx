import './App.css'
import JoinCreateChat from './Components/JoinCreateChat';
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <>
      <JoinCreateChat />
      <Toaster
        position="top-center"
        reverseOrder={false}
      />
    </>
  )
}

export default App
