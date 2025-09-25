'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

// 游戏常量
const GRID_SIZE = 20;
const CELL_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_FOOD = { x: 15, y: 15 };
const INITIAL_DIRECTION = { x: 0, y: -1 };
const GAME_SPEED = 200; // 增加初始速度值，降低游戏速度
const MIN_SPEED = 80;   // 增加最小速度值，进一步降低最大速度
const SPEED_INCREMENT = 2;

export default function SnakeGame() {
  // 游戏状态
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [food, setFood] = useState(INITIAL_FOOD);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [highScore, setHighScore] = useState(0);
  const [gameSpeed, setGameSpeed] = useState(GAME_SPEED);
  
  const directionRef = useRef(direction);
  const gameLoopRef = useRef<NodeJS.Timeout | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const scoreRef = useRef(0);

  // 生成随机食物位置
  const generateFood = useCallback(() => {
    const newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE)
    };
    
    // 确保食物不在蛇身上
    const isOnSnake = snake.some(segment => 
      segment.x === newFood.x && segment.y === newFood.y
    );
    
    if (isOnSnake) {
      return generateFood();
    }
    
    return newFood;
  }, [snake]);

  // 处理键盘输入
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // 空格键暂停/继续游戏
    if (e.key === ' ') {
      setIsPaused(prev => !prev);
      return;
    }
    
    // WASD 和方向键控制
    switch (e.key) {
      case 'w':
      case 'ArrowUp':
        if (directionRef.current.y === 0) {
          directionRef.current = { x: 0, y: -1 };
          setDirection({ x: 0, y: -1 });
        }
        break;
      case 's':
      case 'ArrowDown':
        if (directionRef.current.y === 0) {
          directionRef.current = { x: 0, y: 1 };
          setDirection({ x: 0, y: 1 });
        }
        break;
      case 'a':
      case 'ArrowLeft':
        if (directionRef.current.x === 0) {
          directionRef.current = { x: -1, y: 0 };
          setDirection({ x: -1, y: 0 });
        }
        break;
      case 'd':
      case 'ArrowRight':
        if (directionRef.current.x === 0) {
          directionRef.current = { x: 1, y: 0 };
          setDirection({ x: 1, y: 0 });
        }
        break;
    }
  }, []);

  // 处理触摸开始
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartRef.current = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY
    };
  };

  // 处理触摸结束
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStartRef.current) return;
    
    const touchEnd = {
      x: e.changedTouches[0].clientX,
      y: e.changedTouches[0].clientY
    };
    
    const dx = touchEnd.x - touchStartRef.current.x;
    const dy = touchEnd.y - touchStartRef.current.y;
    
    // 确定滑动方向（需要一定的滑动距离）
    const minSwipeDistance = 30;
    
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > minSwipeDistance) {
      // 水平滑动
      if (dx > 0 && directionRef.current.x === 0) {
        // 右滑
        directionRef.current = { x: 1, y: 0 };
        setDirection({ x: 1, y: 0 });
      } else if (dx < 0 && directionRef.current.x === 0) {
        // 左滑
        directionRef.current = { x: -1, y: 0 };
        setDirection({ x: -1, y: 0 });
      }
    } else if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > minSwipeDistance) {
      // 垂直滑动
      if (dy > 0 && directionRef.current.y === 0) {
        // 下滑
        directionRef.current = { x: 0, y: 1 };
        setDirection({ x: 0, y: 1 });
      } else if (dy < 0 && directionRef.current.y === 0) {
        // 上滑
        directionRef.current = { x: 0, y: -1 };
        setDirection({ x: 0, y: -1 });
      }
    }
    
    touchStartRef.current = null;
  };

  // 移动蛇
  const moveSnake = useCallback(() => {
    if (gameOver || isPaused || !gameStarted) return;
    
    setSnake(prevSnake => {
      const newSnake = [...prevSnake];
      const head = { ...newSnake[0] };
      
      // 根据方向移动头部
      head.x += directionRef.current.x;
      head.y += directionRef.current.y;
      
      // 检查边界碰撞
      if (
        head.x < 0 || 
        head.x >= GRID_SIZE || 
        head.y < 0 || 
        head.y >= GRID_SIZE
      ) {
        setGameOver(true);
        return prevSnake;
      }
      
      // 检查自身碰撞
      if (newSnake.some(segment => segment.x === head.x && segment.y === head.y)) {
        setGameOver(true);
        return prevSnake;
      }
      
      newSnake.unshift(head);
      
      // 检查是否吃到食物
      if (head.x === food.x && head.y === food.y) {
        // 增加分数
        const newScore = scoreRef.current + 10;
        scoreRef.current = newScore;
        setScore(newScore);
        
        // 更新最高分
        if (newScore > highScore) {
          setHighScore(newScore);
          // 保存到本地存储
          if (typeof window !== 'undefined') {
            localStorage.setItem('snakeHighScore', newScore.toString());
          }
        }
        
        // 提高游戏速度（每获得50分）
        if (newScore % 50 === 0 && gameSpeed > MIN_SPEED) {
          const newSpeed = Math.max(MIN_SPEED, gameSpeed - SPEED_INCREMENT);
          setGameSpeed(newSpeed);
        }
        
        // 生成新食物
        setFood(generateFood());
      } else {
        // 移除尾部
        newSnake.pop();
      }
      
      return newSnake;
    });
  }, [food, gameOver, generateFood, isPaused, gameStarted, highScore, gameSpeed]);

  // 重置游戏
  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setFood(INITIAL_FOOD);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setGameOver(false);
    setScore(0);
    scoreRef.current = 0;
    setIsPaused(false);
    setGameStarted(false);
    setGameSpeed(GAME_SPEED);
  };

  // 开始游戏
  const startGame = () => {
    if (!gameStarted) {
      setGameStarted(true);
      setIsPaused(false);
    }
  };

  // 游戏循环
  useEffect(() => {
    if (gameStarted && !gameOver && !isPaused) {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
      gameLoopRef.current = setInterval(moveSnake, gameSpeed);
    }
    
    return () => {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
      }
    };
  }, [moveSnake, gameOver, isPaused, gameStarted, gameSpeed]);

  // 键盘事件监听
  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  // 初始化食物和高分
  useEffect(() => {
    setFood(generateFood());
    
    // 从本地存储获取最高分
    if (typeof window !== 'undefined') {
      const savedHighScore = localStorage.getItem('snakeHighScore');
      if (savedHighScore) {
        setHighScore(parseInt(savedHighScore, 10));
      }
    }
  }, [generateFood]);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 p-4">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl overflow-hidden">
        {/* 头部 */}
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 p-6 text-white">
          <h1 className="text-3xl font-bold text-center">贪吃蛇游戏</h1>
          <div className="flex justify-between items-center mt-4">
            <div className="flex space-x-4">
              <div className="text-lg font-semibold">得分: {score}</div>
              <div className="text-lg font-semibold">最高分: {highScore}</div>
            </div>
            <div className="flex space-x-2">
              {!gameStarted ? (
                <button 
                  onClick={startGame}
                  className="px-4 py-2 bg-green-500 hover:bg-green-600 rounded-lg font-medium transition-colors"
                >
                  开始游戏
                </button>
              ) : (
                <>
                  <button 
                    onClick={() => setIsPaused(!isPaused)}
                    className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 rounded-lg font-medium transition-colors"
                  >
                    {isPaused ? '继续' : '暂停'}
                  </button>
                  <button 
                    onClick={resetGame}
                    className="px-4 py-2 bg-red-500 hover:bg-red-600 rounded-lg font-medium transition-colors"
                  >
                    重新开始
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
        
        {/* 游戏区域 */}
        <div className="p-6">
          <div 
            className="relative mx-auto bg-gray-800 rounded-lg overflow-hidden border-4 border-gray-700"
            style={{ 
              width: GRID_SIZE * CELL_SIZE, 
              height: GRID_SIZE * CELL_SIZE 
            }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {/* 游戏网格 */}
            {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, index) => (
              <div
                key={index}
                className="absolute border border-gray-700"
                style={{
                  width: CELL_SIZE - 1,
                  height: CELL_SIZE - 1,
                  left: (index % GRID_SIZE) * CELL_SIZE,
                  top: Math.floor(index / GRID_SIZE) * CELL_SIZE,
                }}
              />
            ))}
            
            {/* 蛇 */}
            {snake.map((segment, index) => (
              <div
                key={index}
                className={`absolute rounded-sm ${
                  index === 0 
                    ? 'bg-gradient-to-r from-green-400 to-emerald-500' // 蛇头
                    : 'bg-gradient-to-r from-green-500 to-emerald-600'  // 蛇身
                }`}
                style={{
                  width: CELL_SIZE - 2,
                  height: CELL_SIZE - 2,
                  left: segment.x * CELL_SIZE + 1,
                  top: segment.y * CELL_SIZE + 1,
                  zIndex: 10,
                }}
              />
            ))}
            
            {/* 食物 */}
            <div
              className="absolute rounded-full bg-gradient-to-r from-red-500 to-orange-500 animate-pulse"
              style={{
                width: CELL_SIZE - 4,
                height: CELL_SIZE - 4,
                left: food.x * CELL_SIZE + 2,
                top: food.y * CELL_SIZE + 2,
                zIndex: 5,
              }}
            />
            
            {/* 游戏结束遮罩 */}
            {gameOver && (
              <div className="absolute inset-0 bg-black bg-opacity-70 flex flex-col items-center justify-center">
                <div className="text-white text-2xl font-bold mb-4">游戏结束!</div>
                <div className="text-white text-xl mb-2">最终得分: {score}</div>
                <div className="text-white text-lg mb-6">最高分: {highScore}</div>
                <button
                  onClick={resetGame}
                  className="px-6 py-3 bg-gradient-to-r from-purple-500 to-indigo-500 text-white font-bold rounded-full hover:from-purple-600 hover:to-indigo-600 transition-all transform hover:scale-105"
                >
                  再玩一次
                </button>
              </div>
            )}
            
            {/* 暂停遮罩 */}
            {isPaused && !gameOver && gameStarted && (
              <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                <div className="text-white text-2xl font-bold">游戏已暂停</div>
              </div>
            )}
            
            {/* 开始前遮罩 */}
            {!gameStarted && (
              <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                <div className="text-white text-center">
                  <div className="text-2xl font-bold mb-4">准备开始游戏</div>
                  <div className="text-lg mb-2">使用 WASD 或方向键控制</div>
                  <div className="text-lg">空格键暂停/继续</div>
                </div>
              </div>
            )}
          </div>
          
          {/* 游戏信息 */}
          <div className="mt-4 flex justify-between items-center">
            <div className="text-gray-600">
              速度: {Math.round((GAME_SPEED - gameSpeed + MIN_SPEED) / SPEED_INCREMENT) + 1}
            </div>
            <div className="text-gray-600">
              长度: {snake.length}
            </div>
          </div>
          
          {/* 控制说明 */}
          <div className="mt-6 bg-gray-50 rounded-lg p-4">
            <h2 className="text-lg font-semibold text-gray-800 mb-2">游戏控制</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="font-medium text-gray-700">键盘控制</h3>
                <ul className="mt-2 space-y-1 text-gray-600">
                  <li>↑ 或 W - 向上移动</li>
                  <li>↓ 或 S - 向下移动</li>
                  <li>← 或 A - 向左移动</li>
                  <li>→ 或 D - 向右移动</li>
                  <li>空格 - 暂停/继续</li>
                </ul>
              </div>
              <div>
                <h3 className="font-medium text-gray-700">触摸控制</h3>
                <ul className="mt-2 space-y-1 text-gray-600">
                  <li>↑ 上滑 - 向上移动</li>
                  <li>↓ 下滑 - 向下移动</li>
                  <li>← 左滑 - 向左移动</li>
                  <li>→ 右滑 - 向右移动</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}