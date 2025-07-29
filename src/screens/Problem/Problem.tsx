import { useState, useRef, useEffect } from 'react';
import { Text, View } from 'react-native';
import { SafeScreen } from '@/components/templates';
import { useAppContext } from '@/store/AppContext';
import { Keypad } from '@/components/organisms';
import { Paths } from '@/navigation/paths';
import { generateMathProblem } from '@/helper'
import { colors } from '@/theme/color';
import LottieView from "lottie-react-native";
import lottieCorrect from '../../../assets/lottie/lottie-correct.json'
import lottieWrong from '../../../assets/lottie/lottie-wrong.json'
import lottieStar from '../../../assets/lottie/lottie-star.json'
import lottieTrophy from '../../../assets/lottie/lottie-trophy.json'


export const Problem = ({navigation}) => {
  const { state: { level, operators } } = useAppContext();
  const operatorArr = Object.keys(operators).filter(key => operators[key])
  const [math, setMath] = useState(generateMathProblem(level, operatorArr))
  const [stars, setStars] = useState(0)
  const [trophies, setTrophies] = useState(0)
  const [answer, setAnswer] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [correct, setCorrect] = useState(false)
  const modalGifRef = useRef()
  const starRef = useRef()
  const trophyRef = useRef()
  
  useEffect(() => {
    if (trophies % 10 === 0) {
      // push new screen with game
      navigation.push(Paths.MiniGame)
    }
  }, [trophies])

  const handleNewMathProblem = () =>  setMath(generateMathProblem(level, operatorArr))

  const clearModal = () => {
    setTimeout(() => {
      setShowModal(false)
    }, 1700);
  }

  const handleCheck = () => {
    console.log('handle check', answer,'=', math.answer)
    // check answer with typeed answer
    // if correct 
    if (answer == math.answer) {
      // call trophy
      setCorrect(true)
      setShowModal(true)
      // clear answer
      setAnswer('')
      clearModal()
      // call new math problem
      handleNewMathProblem()
      // play modal lottie anime correct/incorrect
      setTimeout(() => {
        // this setTimeout is needed b/c of a small bug where after the 1st time the animation 
        // plays, it won't play again until a opposite lottie plays.
        modalGifRef?.current?.play()
      }, 1);
      // play lottie score animation
      setTimeout(() => {
        starRef?.current?.play()
        setTimeout(() => {
          const totalStars = stars + 1;
          setStars(totalStars)
          if (totalStars % 10 === 0) {
            const totalTrophies = totalStars / 10;
            setTrophies(totalTrophies)
            trophyRef?.current?.play()
          }
        }, 800);
      }, 1800);
    } else {
      // else incorrect
      setCorrect(false)
      setShowModal(true)
      setAnswer('')
      clearModal()
    }
  }

  const handleKeyPress = (key) => {
    if (key === 'check') {
      handleCheck()
    } else if (key === 'del') {
      setAnswer(answer.slice(0, -1))
    } else {
      if (answer.length < 8) {
        setAnswer(answer+key)
      }
    }
  }

  return (
    <SafeScreen>
      <LottieView 
        source={lottieTrophy}
        style={{position: 'absolute', width: "100", height: "100", right: 150, top: 15 }}
        loop={false}
        autoPlay
        ref={trophyRef}
      />
      <Text style={{position: 'absolute', right: 140, top: 35, fontSize: 50}}>{trophies}</Text>
      <LottieView 
        source={lottieStar}
        style={{position: 'absolute', width: "100", height: "100", right: 45, top: 20 }}
        loop={false}
        autoPlay
        ref={starRef}
      />
      <Text style={{position: 'absolute', right: 20, top: 35, fontSize: 50}}>{stars}</Text>

      <View style={styles.container}>
        <Text style={styles.num1}>{math.num1}</Text>
        <Text style={styles.operator}>{math.operatorSign}</Text>
        <Text style={styles.num2}>{math.num2}</Text>
        <Text style={styles.line}>{'______'}</Text>
        <Text style={styles.answer}>{answer}</Text>
        <Keypad onKeyPress={handleKeyPress} />
      </View>
      {showModal && (
        <View style={styles.lottieCont}>
          <LottieView 
            source={correct ? lottieCorrect : lottieWrong}
            style={{position: 'absolute', width: "100%", height: "60%"}}
            ref={modalGifRef}
            autoPlay
            loop={false}
          />
        </View>
      )} 
    </SafeScreen>
  )
}

const styles = {
  container: {
    paddingTop: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  num1: {
    fontSize: 120,
    color: colors.turq
  },
  num2: {
    marginTop: -40,
    fontSize: 120,
    color: colors.blueYm
  },
  button: {
    backgroundColor: 'pink',
    width: 300,
    height: 100,
  },
  lottieCont: {
    zIndex: 1, 
    position: 'absolute',
    width: '100%', 
    height: '130%',
    backgroundColor: 'rgba(0,0,0,0.5)'
  },
  operator: {
    marginTop: -40,
    alignSelf: 'flex-start',
    paddingLeft: 200,
    fontSize: 120,
    color: colors.atomicTan
  },
  line: {
    marginTop: -80,
    fontSize: 120,
    color: colors.yellow,
  },
  answer: {
    fontSize: 120,
    color: colors.lightPurp
  }
}