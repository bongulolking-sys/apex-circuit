import {Routes,Route} from 'react-router-dom';
import Layout from './components/layout/Layout';
import Home from './pages/Home'; import Drivers from './pages/Drivers'; import Garage from './pages/Garage'; import Circuits from './pages/Circuits'; import Race from './pages/Race'; import Statistics from './pages/Statistics';
export default function App(){return(<Routes><Route element={<Layout/>}><Route path="/" element={<Home/>}/><Route path="/drivers" element={<Drivers/>}/><Route path="/garage" element={<Garage/>}/><Route path="/circuits" element={<Circuits/>}/><Route path="/race" element={<Race/>}/><Route path="/statistics" element={<Statistics/>}/><Route path="*" element={<Home/>}/></Route></Routes>);}
