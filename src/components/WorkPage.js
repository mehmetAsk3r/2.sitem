import React, { useRef, useEffect, useState } from 'react';
import styled, { ThemeProvider } from 'styled-components'
import {DarkTheme} from './Themes';
import {motion} from 'framer-motion';

import LogoComponent from '../subComponents/LogoComponent';
import PowerButton from '../subComponents/PowerButton';
import AnaTitle from '../subComponents/AnaTitle';
import SocialIcons from '../subComponents/SocialIcons';

import { CasinoChip } from './AllSvgs';
import Card from '../subComponents/Card';
import { fetchProjects } from '../config/api';
import Work from "../content/works.json"




  const Box = styled.div`
    background-color: ${props=>props.theme.body};
    
    height: 400vh;
    position: relative;
    display: flex; 
    align-items: center;

    `

    const Main = styled(motion.ul)`

    position: fixed;
    top: 12rem;
    left: calc(10rem + 15vw);
    height: 80vh;
    display: flex;
    justify-content: center;
    align-items: center;

    color: white;

    @media screen and (max-width: 800px) {
      left: 100%;
      transform: translateX(0);
      width: 90vw;
      height: 40vh;
      gap: 0.5rem;
    }

    `


    const Rotate = styled.span`

      display: block;
      position: fixed; 
      right: 3rem;
      bottom: 2rem; 
      width: 80px; 
      height: 80px;
      z-index: 1;

    `

  // Framer-motion Yapılandırması 
  const container = {
    hidden:{opacity: 0},   
    show: {
      opacity: 1, 

      transition: {
        staggerChildren: 0.5,
        duration: 0.5,
      }
    }
  }

const WorkPage = () => {
  const [projects, setProjects] = useState(Work);

  useEffect(() => {
    fetchProjects()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setProjects(data.map((p) => ({
            id: p.id,
            name: p.title,
            description: p.description || "",
            tags: p.tags ? JSON.parse(p.tags) : [],
            demo: p.liveUrl || "",
            github: p.gitHubUrl || "",
          })));
        }
      })
      .catch(() => {}); // fallback: src/content/works.json
  }, []);

  const ref = useRef(null)
  const casinochip = useRef(null)
  
  useEffect(() => {
    let element = ref.current;

    const rotate = () => {
      element.style.transform = `translateX(${-window.pageYOffset}px)`
      //Sayfada casinochip uygulamasının donmesi için
      casinochip.current.style.transform = `rotate(` + -window.pageYOffset + 'deg)'
    }

    window.addEventListener('scroll', rotate)

    return () => window.removeEventListener('scroll', rotate)

  },[])
    

  return (
    <ThemeProvider theme={DarkTheme}>
      
      <Box>

        <LogoComponent theme='dark'/>
        <PowerButton/>
        <SocialIcons theme='dark'/>

        <Main ref={ref} variants={container} initial='hidden' animate='show'>
          {
            projects.map(d => <Card key={d.id} data={d}/>)
          }
        </Main>
        
        <Rotate ref={casinochip}>
        <CasinoChip width={80} height={80} fill={DarkTheme.text}/>
        </Rotate>

        <AnaTitle text="PROJELER" top='10%' right="20%" />
      </Box>

      
    </ThemeProvider>
  
  )
}
export default WorkPage
