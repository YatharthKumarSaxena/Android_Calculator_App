import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    Dimensions,
    ScrollView,
    SafeAreaView,
    Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const HISTORY_KEY = '@calculator_history';
const MAX_HISTORY = 10;

export default function App() {
    // State Management
    const [expression, setExpression] = useState('');
    const [result, setResult] = useState('0');
    const [isScientific, setIsScientific] = useState(false);
    const [isDark, setIsDark] = useState(false);
    const [history, setHistory] = useState([]);
    const [isRadian, setIsRadian] = useState(true); // true = Radian, false = Degree
    const [showHistoryPanel, setShowHistoryPanel] = useState(false);
    const [showEditMode, setShowEditMode] = useState(false);
    const [historyIndex, setHistoryIndex] = useState(-1); // -1 = current, 0+ = history index
    const [cursorPos, setCursorPos] = useState(0); // Cursor position in expression for edit mode

    // Load history on app start
    useEffect(() => {
        loadHistory();
    }, []);

    // AsyncStorage Functions
    const loadHistory = async () => {
        try {
            const savedHistory = await AsyncStorage.getItem(HISTORY_KEY);
            if (savedHistory) {
                setHistory(JSON.parse(savedHistory));
            }
        } catch (error) {
            console.error('Error loading history:', error);
        }
    };

    const saveToHistory = async (expr, res) => {
        try {
            const newEntry = {
                expression: expr,
                result: res,
                timestamp: new Date().toLocaleTimeString(),
            };

            let updatedHistory = [newEntry, ...history];
            // Keep only last 10 calculations
            if (updatedHistory.length > MAX_HISTORY) {
                updatedHistory = updatedHistory.slice(0, MAX_HISTORY);
            }

            setHistory(updatedHistory);
            await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
            console.log('Calculation saved to history:', newEntry);
        } catch (error) {
            console.error('Error saving to history:', error);
        }
    };

    const clearHistory = async () => {
        try {
            console.log('Clearing history...');

            // Remove from AsyncStorage first
            await AsyncStorage.removeItem(HISTORY_KEY);

            // Then clear from state
            setHistory([]);

            // Then close and reopen panel
            setShowHistoryPanel(false);

            setTimeout(() => {
                setShowHistoryPanel(true);
                Alert.alert('✓ History Cleared', 'All ' + history.length + ' calculations have been deleted');
            }, 150);

        } catch (error) {
            console.error('Error clearing history:', error);
            Alert.alert('⚠ Error', 'Could not clear history');
        }
    };

    // Calculator Logic Functions
    const handleNumberPress = (num) => {
        // If in edit mode, insert at cursor position
        if (showEditMode) {
            const newExpr = expression.substring(0, cursorPos) + num + expression.substring(cursorPos);
            setExpression(newExpr);
            setCursorPos(cursorPos + 1);
            return;
        }
        // If we just pressed =, start fresh with new number
        if (!expression && result !== '0' && !result.includes('Error')) {
            setExpression(num);
            setResult('0');
        } else {
            setExpression(expression + num);
        }
    };

    const handleDecimal = () => {
        // If in edit mode, insert at cursor position
        if (showEditMode) {
            const newExpr = expression.substring(0, cursorPos) + '.' + expression.substring(cursorPos);
            setExpression(newExpr);
            setCursorPos(cursorPos + 1);
            return;
        }
        // Prevent multiple decimals in same number
        let currentExpression = expression;
        if (!expression && result !== '0' && !result.includes('Error')) {
            currentExpression = result;
            setExpression(result);
        }

        const lastNumber = currentExpression.split(/[\+\-\*\/\(\)\^\s]/).pop();
        if (!lastNumber.includes('.')) {
            setExpression(currentExpression + '.');
        }
    };

    const handlePercentage = () => {
        // In scientific mode, % works as modulo operator
        if (isScientific) {
            // If in edit mode, insert at cursor position
            if (showEditMode) {
                const newExpr = expression.substring(0, cursorPos) + '%' + expression.substring(cursorPos);
                setExpression(newExpr);
                setCursorPos(cursorPos + 1);
                return;
            }
            setExpression(expression + '%');
            return;
        }

        // In normal mode, % converts to percentage (divide by 100)
        if (!expression) return;

        try {
            // Convert to percentage (divide by 100)
            const num = parseFloat(expression);
            if (!isNaN(num)) {
                setExpression((num / 100).toString());
            }
        } catch (error) {
            console.error('Percentage error:', error);
        }
    };

    const handleFactorial = () => {
        if (!expression) return;

        // Don't calculate immediately, just add to expression
        // This allows combining like "5! * 67!"
        setExpression(expression + '!');
    };

    const handleReciprocal = () => {
        if (!expression) return;

        try {
            const num = parseFloat(expression);
            if (num === 0) {
                setResult('Error: Division by zero');
            } else {
                const reciprocal = 1 / num;
                setExpression(reciprocal.toString());
            }
        } catch (error) {
            console.error('Reciprocal error:', error);
        }
    };

    const handlePi = () => {
        if (showEditMode) {
            const newExpr = expression.substring(0, cursorPos) + 'π' + expression.substring(cursorPos);
            setExpression(newExpr);
            setCursorPos(cursorPos + 1);
            return;
        }
        setExpression(expression + 'π');
    };

    const handleE = () => {
        if (showEditMode) {
            const newExpr = expression.substring(0, cursorPos) + 'e' + expression.substring(cursorPos);
            setExpression(newExpr);
            setCursorPos(cursorPos + 1);
            return;
        }
        setExpression(expression + 'e');
    };

    const handleArcsin = () => {
        if (showEditMode) {
            const newExpr = expression.substring(0, cursorPos) + 'asin(' + expression.substring(cursorPos);
            setExpression(newExpr);
            setCursorPos(cursorPos + 5);
            return;
        }
        setExpression(expression + 'asin(');
    };

    const handleArccos = () => {
        if (showEditMode) {
            const newExpr = expression.substring(0, cursorPos) + 'acos(' + expression.substring(cursorPos);
            setExpression(newExpr);
            setCursorPos(cursorPos + 5);
            return;
        }
        setExpression(expression + 'acos(');
    };

    const handleArctan = () => {
        if (showEditMode) {
            const newExpr = expression.substring(0, cursorPos) + 'atan(' + expression.substring(cursorPos);
            setExpression(newExpr);
            setCursorPos(cursorPos + 5);
            return;
        }
        setExpression(expression + 'atan(');
    };

    const handleNthRoot = () => {
        if (showEditMode) {
            const newExpr = expression.substring(0, cursorPos) + 'root(' + expression.substring(cursorPos);
            setExpression(newExpr);
            setCursorPos(cursorPos + 5);
            return;
        }
        setExpression(expression + 'root(');
    };

    const handleExpE = () => {
        if (showEditMode) {
            const newExpr = expression.substring(0, cursorPos) + 'e^(' + expression.substring(cursorPos);
            setExpression(newExpr);
            setCursorPos(cursorPos + 3);
            return;
        }
        setExpression(expression + 'e^(');
    };

    const handleNCr = () => {
        if (showEditMode) {
            const newExpr = expression.substring(0, cursorPos) + 'C(' + expression.substring(cursorPos);
            setExpression(newExpr);
            setCursorPos(cursorPos + 2);
            return;
        }
        setExpression(expression + 'C(');
    };

    const handleNPr = () => {
        if (showEditMode) {
            const newExpr = expression.substring(0, cursorPos) + 'P(' + expression.substring(cursorPos);
            setExpression(newExpr);
            setCursorPos(cursorPos + 2);
            return;
        }
        setExpression(expression + 'P(');
    };

    const handleNaturalLog = () => {
        if (showEditMode) {
            const newExpr = expression.substring(0, cursorPos) + 'ln(' + expression.substring(cursorPos);
            setExpression(newExpr);
            setCursorPos(cursorPos + 3);
            return;
        }
        setExpression(expression + 'ln(');
    };

    const handleComma = () => {
        // If in edit mode, insert at cursor position
        if (showEditMode) {
            const newExpr = expression.substring(0, cursorPos) + ',' + expression.substring(cursorPos);
            setExpression(newExpr);
            setCursorPos(cursorPos + 1);
            return;
        }
        setExpression(expression + ',');
    };

    // Token-based cursor navigation
    const moveLeftByToken = () => {
        if (cursorPos <= 0) {
            setCursorPos(0);
            return;
        }

        let newPos = cursorPos - 1;
        const char = expression[newPos];

        // Multi-character functions and keywords
        const functions = ['sin', 'cos', 'tan', 'sqrt', 'asin', 'acos', 'atan', 'log', 'ln', 'root', 'exp'];
        
        // Check if we're at the end of a function name
        for (let func of functions) {
            if (newPos >= func.length - 1) {
                const substr = expression.substring(newPos - func.length + 1, newPos + 1);
                if (substr === func) {
                    setCursorPos(newPos - func.length + 1);
                    return;
                }
            }
        }

        // Check for multi-char operators and symbols
        if (newPos > 0) {
            const twoChar = expression.substring(newPos - 1, newPos + 1);
            if (['**', '!', 'e^', 'π', '==', '!=', '<=', '>='].includes(twoChar) || twoChar[0] === 'e' || twoChar[0] === 'π') {
                newPos -= 1;
            }
        }

        // Skip whitespace to the left
        while (newPos > 0 && expression[newPos - 1] === ' ') {
            newPos--;
        }

        // Move to start of current token (word/number/operator)
        if (/[0-9\.]/.test(expression[newPos])) {
            // Number: move to start of number
            while (newPos > 0 && /[0-9\.]/.test(expression[newPos - 1])) {
                newPos--;
            }
        } else if (/[a-zA-Z]/.test(expression[newPos])) {
            // Letter: move to start of word
            while (newPos > 0 && /[a-zA-Z]/.test(expression[newPos - 1])) {
                newPos--;
            }
        }
        // else: single character operators stay as is

        setCursorPos(newPos);
    };

    const moveRightByToken = () => {
        if (cursorPos >= expression.length) {
            setCursorPos(expression.length);
            return;
        }

        let newPos = cursorPos;
        const char = expression[newPos];

        // Multi-character functions and keywords
        const functions = ['sin', 'cos', 'tan', 'sqrt', 'asin', 'acos', 'atan', 'log', 'ln', 'root', 'exp'];

        // Check if we're starting a function name
        for (let func of functions) {
            if (expression.substring(newPos, newPos + func.length) === func) {
                setCursorPos(newPos + func.length);
                return;
            }
        }

        // Handle two-character blocks
        if (newPos + 1 < expression.length) {
            const twoChar = expression.substring(newPos, newPos + 2);
            if (['**', 'e^', '==', '!=', '<=', '>='].includes(twoChar)) {
                newPos += 2;
                setCursorPos(newPos);
                return;
            }
        }

        if (char === ' ') {
            // Skip whitespace
            while (newPos < expression.length && expression[newPos] === ' ') {
                newPos++;
            }
        } else if (/[0-9\.]/.test(char)) {
            // Number: move to end of number
            while (newPos < expression.length && /[0-9\.]/.test(expression[newPos])) {
                newPos++;
            }
        } else if (/[a-zA-Z]/.test(char)) {
            // Letter: move to end of word
            while (newPos < expression.length && /[a-zA-Z]/.test(expression[newPos])) {
                newPos++;
            }
        } else {
            // Single character operator/symbol
            newPos++;
        }

        setCursorPos(newPos);
    };

    const loadHistoryItem = (index) => {
        if (index >= 0 && index < history.length) {
            setHistoryIndex(index);
            setExpression(history[index].expression);
            setResult(history[index].result);
        }
    };

    const goBackHistory = () => {
        if (historyIndex === -1) {
            // Currently viewing new calculation, go to last history item
            if (history.length > 0) {
                loadHistoryItem(0);
            }
        } else if (historyIndex < history.length - 1) {
            // Go further back in history
            loadHistoryItem(historyIndex + 1);
        }
    };

    const goForwardHistory = () => {
        if (historyIndex > 0) {
            // Go forward in history
            loadHistoryItem(historyIndex - 1);
        } else if (historyIndex === 0) {
            // Go back to current/new calculation
            setHistoryIndex(-1);
            setExpression('');
            setResult('0');
        }
    };

    const handleOperator = (op) => {
        // If in edit mode, insert operator at cursor position
        if (showEditMode) {
            const newExpr = expression.substring(0, cursorPos) + op + expression.substring(cursorPos);
            setExpression(newExpr);
            setCursorPos(cursorPos + op.length);
            return;
        }
        // Prevent multiple operators in a row
        const lastChar = expression.trim().slice(-1);
        if (lastChar && !lastChar.match(/[0-9\.\)!πe]/)) {
            return;
        }

        // If expression is empty, use result as starting point
        let currentExpression = expression;
        if (!expression && result !== '0' && !result.includes('Error')) {
            currentExpression = result;
        }

        if (currentExpression) {
            setExpression(currentExpression + op);
        }
    };

    const handleScientificFunction = (func) => {
        // Support edit mode - insert at cursor position
        if (showEditMode && expression) {
            let insertText = '';

            switch (func) {
                case 'sin':
                    insertText = 'sin(';
                    break;
                case 'cos':
                    insertText = 'cos(';
                    break;
                case 'tan':
                    insertText = 'tan(';
                    break;
                case 'sqrt':
                    insertText = 'sqrt(';
                    break;
                case 'log':
                    insertText = 'log(';
                    break;
                case '(':
                    insertText = '(';
                    break;
                case ')':
                    insertText = ')';
                    break;
                default:
                    insertText = '';
            }

            if (insertText) {
                const newExpr = expression.substring(0, cursorPos) + insertText + expression.substring(cursorPos);
                setExpression(newExpr);
                setCursorPos(cursorPos + insertText.length);
                return;
            }
        }

        let newExpression = expression;

        // If expression is empty after =, use result as starting point for most functions
        if (!expression && result !== '0' && !result.includes('Error')) {
            if (['sin', 'cos', 'tan', 'sqrt', 'log', '('].includes(func)) {
                // For these functions, start fresh
                newExpression = '';
            } else if (func === ')') {
                // Closing parenthesis can use result
                newExpression = result;
            } else {
                newExpression = '';
            }
        }

        switch (func) {
            case 'sin':
                newExpression += 'sin(';
                break;
            case 'cos':
                newExpression += 'cos(';
                break;
            case 'tan':
                newExpression += 'tan(';
                break;
            case 'sqrt':
                newExpression += 'sqrt(';
                break;
            case 'log':
                newExpression += 'log(';
                break;
            case '(':
                newExpression += '(';
                break;
            case ')':
                newExpression += ')';
                break;
            case '^':
                if (!expression && result !== '0' && !result.includes('Error')) {
                    newExpression = result;
                }
                newExpression += '^';
                break;
            default:
                break;
        }
        setExpression(newExpression);
    };

    const convertDegreesToRadians = (expr) => {
        let result = '';
        let i = 0;

        while (i < expr.length) {
            // Check for sin(
            if (expr.substr(i, 4) === 'sin(' && expr[i-1] !== 'a') {
                result += 'Math.sin(d2r(';
                i += 4;
                // Find matching closing paren
                let parenCount = 1;
                let argStart = i;
                while (i < expr.length && parenCount > 0) {
                    if (expr[i] === '(') parenCount++;
                    if (expr[i] === ')') parenCount--;
                    i++;
                }
                result += expr.substring(argStart, i - 1) + '))';
            } else if (expr.substr(i, 4) === 'cos(' && expr[i-1] !== 'a') {
                result += 'Math.cos(d2r(';
                i += 4;
                let parenCount = 1;
                let argStart = i;
                while (i < expr.length && parenCount > 0) {
                    if (expr[i] === '(') parenCount++;
                    if (expr[i] === ')') parenCount--;
                    i++;
                }
                result += expr.substring(argStart, i - 1) + '))';
            } else if (expr.substr(i, 4) === 'tan(' && expr[i-1] !== 'a') {
                result += 'Math.tan(d2r(';
                i += 4;
                let parenCount = 1;
                let argStart = i;
                while (i < expr.length && parenCount > 0) {
                    if (expr[i] === '(') parenCount++;
                    if (expr[i] === ')') parenCount--;
                    i++;
                }
                result += expr.substring(argStart, i - 1) + '))';
            } else {
                result += expr[i];
                i++;
            }
        }

        return result;
    };

    const evaluateExpression = () => {
        if (!expression) return;

        try {
            // Validate expression format before evaluation
            const expr = expression.trim();
            
            // Check for invalid starting characters
            if (/^[+*/%)]/.test(expr)) {
                throw new Error('Invalid: starts with operator');
            }
            
            // Check for invalid ending characters
            if (/[+\-*/%^(,]$/.test(expr)) {
                throw new Error('Invalid: ends with operator');
            }
            
            // Check for consecutive operators (but allow minus after operator for negative numbers)
            if (/[+*/%^]\s*[+*/%^]/.test(expr)) {
                throw new Error('Consecutive operators');
            }
            
            // Check for invalid characters
            if (/[^0-9+\-*/%^().\w°π!,\s]/.test(expr)) {
                throw new Error('Invalid characters');
            }
            
            // Check for standalone comma (not inside function)
            let parenDepth = 0;
            for (let i = 0; i < expr.length; i++) {
                if (expr[i] === '(') parenDepth++;
                if (expr[i] === ')') parenDepth--;
                if (expr[i] === ',' && parenDepth === 0) {
                    throw new Error('Comma only in functions');
                }
            }
            
            // Check for balanced parentheses
            let parenCount = 0;
            for (let char of expr) {
                if (char === '(') parenCount++;
                if (char === ')') parenCount--;
                if (parenCount < 0) {
                    throw new Error('Unmatched )');
                }
            }

            // Auto-close unclosed parentheses
            let autoClosedExpr = expression;
            let openParens = parenCount;

            // Add closing parentheses if needed
            while (openParens > 0) {
                autoClosedExpr += ')';
                openParens--;
            }

            // [FIX 1] Define degree to radian converter AT THE TOP so it's available everywhere
            const d2r = (deg) => deg * (Math.PI / 180);

            // Convert expression to valid JavaScript math expression
            let evalExpr = autoClosedExpr.replace(/\^/g, '**');

            // CRITICAL: Replace inverse/special functions FIRST to prevent substring matching
            // (e.g., /tan\(/ matching inside atan() and creating aMath.tan error)
            evalExpr = evalExpr
                .replace(/asin\(/g, 'Math.asin(')
                .replace(/acos\(/g, 'Math.acos(')
                .replace(/atan\(/g, 'Math.atan(')
                .replace(/sqrt\(/g, 'Math.sqrt(')
                .replace(/log\(/g, 'Math.log10(')
                .replace(/ln\(/g, 'Math.log(')
                .replace(/π/g, 'Math.PI');

            // If in degree mode, convert trig functions with proper parenthesis matching
            if (!isRadian) {
                evalExpr = convertDegreesToRadians(evalExpr);
            } else {
                evalExpr = evalExpr
                    .replace(/(?<!a)sin\(/g, 'Math.sin(')
                    .replace(/(?<!a)cos\(/g, 'Math.cos(')
                    .replace(/(?<!a)tan\(/g, 'Math.tan(');
            }

            // Replace standalone 'e'
            evalExpr = evalExpr
                .replace(/([^a-zA-Z])e([^a-zA-Z0-9])/g, '$1Math.E$2')
                .replace(/^e([^a-zA-Z0-9])/g, 'Math.E$1')
                .replace(/([^a-zA-Z])e$/g, '$1Math.E')
                .replace(/^e$/g, 'Math.E');

            // Validate asin and acos inputs
            const asinMatch = evalExpr.match(/Math\.asin\(([^)]+)\)/);
            if (asinMatch) {
                try {
                    const value = parseFloat(asinMatch[1]);
                    if (isNaN(value) || value < -1 || value > 1) {
                        throw new Error('asin: -1 to 1 only');
                    }
                } catch (e) {
                    throw new Error('asin error');
                }
            }

            const acosMatch = evalExpr.match(/Math\.acos\(([^)]+)\)/);
            if (acosMatch) {
                try {
                    const value = parseFloat(acosMatch[1]);
                    if (isNaN(value) || value < -1 || value > 1) {
                        throw new Error('acos: -1 to 1 only');
                    }
                } catch (e) {
                    throw new Error('acos error');
                }
            }

            // Formulas
            evalExpr = evalExpr.replace(/root\(([^,]+),\s*([^)]+)\)/g, 'Math.pow($2, 1/$1)');
            evalExpr = evalExpr.replace(/e\^\(([^)]+)\)/g, 'Math.exp($1)');
            evalExpr = evalExpr.replace(/C\(([^,]+),\s*([^)]+)\)/g, (match, n, r) => {
                return `(${n}! / (${r}! * (${n} - ${r})!))`;
            });
            evalExpr = evalExpr.replace(/P\(([^,]+),\s*([^)]+)\)/g, (match, n, r) => {
                return `(${n}! / (${n} - ${r})!)`;
            });

            // Handle factorial
            evalExpr = evalExpr.replace(/(\d+(?:[.,]\d+)?|\([^()]*\))!/g, (match, expr) => {
                try {
                    let n;

                    if (expr.startsWith('(') && expr.endsWith(')')) {
                        const innerExpr = expr.substring(1, expr.length - 1);
                        // [FIX 2] Pass Math and d2r into the inner Function's scope
                        try {
                            n = Function('Math', 'd2r', '"use strict"; return (' + innerExpr + ')')(Math, d2r);
                        } catch (e) {
                            throw new Error('Invalid expression in factorial');
                        }
                    } else {
                        // Convert comma to dot for decimal parsing
                        n = parseFloat(expr.replace(',', '.'));
                    }

                    if (isNaN(n)) throw new Error('Not a number');
                    if (n < 0) throw new Error('Negative not allowed');
                    if (!Number.isInteger(n)) throw new Error('Decimal not allowed');
                    if (n > 170) throw new Error('Too large');

                    const result = calculateFactorial(n);
                    return result.toString();
                } catch (error) {
                    throw new Error(error.message);
                }
            });

            // Check for division by zero
            if (/\/\s*0(?![0-9])/.test(evalExpr)) {
                setResult('Error: Division by zero');
                return;
            }

            // Evaluate final expression
            let calculated;
            try {
                calculated = Function('Math', 'd2r', '"use strict"; return (' + evalExpr + ')')(Math, d2r);
            } catch (e) {
                throw new Error('Invalid mathematical expression: ' + e.message);
            }
            
            // Check for NaN or Infinity results
            if (isNaN(calculated)) {
                throw new Error('Result is not a number (NaN)');
            }
            if (!isFinite(calculated)) {
                throw new Error('Result is infinity');
            }

            const formattedResult = formatLargeNumber(calculated);
            setResult(formattedResult);
            saveToHistory(expression, formattedResult);
            setHistoryIndex(-1);
            setExpression('');

        } catch (error) {
            let errorMsg = error.message || 'Invalid';
            
            // Clean up error messages for common issues
            if (errorMsg.includes('Unexpected token')) {
                errorMsg = 'Syntax error';
            } else if (errorMsg.includes('is not defined')) {
                errorMsg = 'Unknown function';
            } else if (errorMsg.includes('Maximum call stack')) {
                errorMsg = 'Too complex';
            } else if (errorMsg.includes('Division by zero')) {
                errorMsg = '÷0 not allowed';
            }
            
            setResult(`Error: ${errorMsg}`);
            console.error('Calculation error:', error);
        }
    };

    const handleClear = () => {
        setExpression('');
        setResult('0');
    };

    const handleAllClear = async () => {
        // Clear expression and result
        setExpression('');
        setResult('0');
        setHistoryIndex(-1); // Reset history index

        // Also clear history for AC
        try {
            setHistory([]);
            await AsyncStorage.removeItem(HISTORY_KEY);
            console.log('All cleared - expression, result, and history');
        } catch (error) {
            console.error('Error clearing history:', error);
        }
    };

const handleBackspace = () => {
        // If in edit mode, delete token before cursor
        if (showEditMode && cursorPos > 0) {
            deleteTokenBeforeCursor();
        } else if (!showEditMode) {
            // Un sabhi functions ki list jo ek baar mein delete hone chahiye
            const specialTokens = [
                'asin(', 'acos(', 'atan(', 
                'sin(', 'cos(', 'tan(', 
                'sqrt(', 'root(', 'log(', 
                'ln(', 'e^(', 'C(', 'P('
            ];

            // Check karo ki kya expression kisi special token se end ho raha hai
            let matchedToken = specialTokens.find(token => expression.endsWith(token));

            if (matchedToken) {
                // Agar match mil gaya, toh poore word ko ek saath hata do
                setExpression(expression.slice(0, -matchedToken.length));
            } else {
                // Warna normal ek character hatao
                setExpression(expression.slice(0, -1));
            }
        }
    };

    // Delete entire token before cursor (for edit mode)
    const deleteTokenBeforeCursor = () => {
        if (cursorPos <= 0) return;

        let deleteStart = cursorPos - 1;
        const char = expression[deleteStart];

        // Multi-character functions and keywords
        const functions = ['sin', 'cos', 'tan', 'sqrt', 'asin', 'acos', 'atan', 'log', 'ln', 'root', 'exp'];
        
        // For letters, find the entire word and check if it's a function
        if (/[a-zA-Z]/.test(expression[deleteStart])) {
            // Find start of word
            let wordStart = deleteStart;
            while (wordStart > 0 && /[a-zA-Z]/.test(expression[wordStart - 1])) {
                wordStart--;
            }
            // Find end of word
            let wordEnd = deleteStart;
            while (wordEnd < expression.length && /[a-zA-Z]/.test(expression[wordEnd])) {
                wordEnd++;
            }
            
            const word = expression.substring(wordStart, wordEnd);
            
            // Delete the entire word (whether it's a function or not)
            const newExpr = expression.substring(0, wordStart) + expression.substring(wordEnd);
            setExpression(newExpr);
            setCursorPos(wordStart);
            return;
        }

        // Check if we're at the end of a multi-char operator
        if (deleteStart > 0) {
            const twoChar = expression.substring(deleteStart - 1, deleteStart + 1);
            if (['**', '==', '!=', '<=', '>='].includes(twoChar)) {
                const newExpr = expression.substring(0, deleteStart - 1) + expression.substring(deleteStart + 1);
                setExpression(newExpr);
                setCursorPos(deleteStart - 1);
                return;
            }
        }

        // Delete number (all consecutive digits/decimals)
        if (/[0-9\.]/.test(expression[deleteStart])) {
            let startPos = deleteStart;
            // Find start of number
            while (startPos > 0 && /[0-9\.]/.test(expression[startPos - 1])) {
                startPos--;
            }
            const newExpr = expression.substring(0, startPos) + expression.substring(deleteStart + 1);
            setExpression(newExpr);
            setCursorPos(startPos);
            return;
        }

        // Single character operator/symbol
        const newExpr = expression.substring(0, deleteStart) + expression.substring(deleteStart + 1);
        setExpression(newExpr);
        setCursorPos(deleteStart);
    };

    // Delete entire token at cursor position (for edit mode Delete button)
    const deleteTokenAtCursor = () => {
        if (cursorPos >= expression.length) return;

        let deleteStart = cursorPos;
        const char = expression[deleteStart];

        // Multi-character functions and keywords
        const functions = ['sin', 'cos', 'tan', 'sqrt', 'asin', 'acos', 'atan', 'log', 'ln', 'root', 'exp'];
        
        // For letters, first check if we're inside a function name and delete the whole function
        if (/[a-zA-Z]/.test(expression[deleteStart])) {
            // Find start of word
            let wordStart = deleteStart;
            while (wordStart > 0 && /[a-zA-Z]/.test(expression[wordStart - 1])) {
                wordStart--;
            }
            // Find end of word
            let wordEnd = deleteStart;
            while (wordEnd < expression.length && /[a-zA-Z]/.test(expression[wordEnd])) {
                wordEnd++;
            }
            
            const word = expression.substring(wordStart, wordEnd);
            
            // Check if this word is a function name
            if (functions.includes(word)) {
                const newExpr = expression.substring(0, wordStart) + expression.substring(wordEnd);
                setExpression(newExpr);
                return;
            }
            
            // Otherwise just delete the word from cursor onwards
            const newExpr = expression.substring(0, deleteStart) + expression.substring(wordEnd);
            setExpression(newExpr);
            return;
        }

        // Check if we're starting a function name
        for (let func of functions) {
            if (expression.substring(cursorPos, cursorPos + func.length) === func) {
                const newExpr = expression.substring(0, cursorPos) + expression.substring(cursorPos + func.length);
                setExpression(newExpr);
                return;
            }
        }

        // Check for multi-char operators
        if (cursorPos + 1 < expression.length) {
            const twoChar = expression.substring(cursorPos, cursorPos + 2);
            if (['**', '==', '!=', '<=', '>='].includes(twoChar)) {
                const newExpr = expression.substring(0, cursorPos) + expression.substring(cursorPos + 2);
                setExpression(newExpr);
                return;
            }
        }

        // Delete number (all consecutive digits/decimals from cursor)
        if (/[0-9\.]/.test(expression[deleteStart])) {
            let endPos = deleteStart;
            while (endPos < expression.length && /[0-9\.]/.test(expression[endPos])) {
                endPos++;
            }
            const newExpr = expression.substring(0, deleteStart) + expression.substring(endPos);
            setExpression(newExpr);
            return;
        }

        // Single character operator/symbol
        const newExpr = expression.substring(0, deleteStart) + expression.substring(deleteStart + 1);
        setExpression(newExpr);
    };

    const handleDeleteCharAt = (index) => {
        const newExpression = expression.slice(0, index) + expression.slice(index + 1);
        setExpression(newExpression);
    };

    // Helper function to calculate factorial
    const calculateFactorial = (n) => {
        if (n < 0) throw new Error('Factorial of negative number');
        if (!Number.isInteger(n)) throw new Error('Factorial requires integer');
        if (n > 170) throw new Error('Factorial > 170 too large');

        let result = 1;
        for (let i = 2; i <= n; i++) {
            result *= i;
        }
        return result;
    };

    // Helper function to format very large/small numbers
    const formatLargeNumber = (num) => {
        // JavaScript can handle up to about 10^308 (max for floats)
        // Allow factorials up to 170! (≈ 10^306)
        const MAX_EXPONENT = 308;
        const MIN_EXPONENT = -308;

        if (num === 0) return '0';

        const absNum = Math.abs(num);

        // Check if number is too large or too small (beyond JavaScript limits)
        if (absNum > 10 ** MAX_EXPONENT || absNum === Infinity) {
            return '∞ (Exceeds JavaScript Limit)';
        }
        if (absNum < 10 ** MIN_EXPONENT && absNum > 0) {
            return '≈ 0 (Underflow)';
        }

        // Use scientific notation for very large or very small numbers
        if (absNum >= 1e7 || (absNum < 1e-4 && absNum > 0)) {
            const exponent = Math.floor(Math.log10(absNum));
            const mantissa = num / Math.pow(10, exponent);

            // Format mantissa to 6 decimal places
            const mantissaFormatted = mantissa.toFixed(6).replace(/\.?0+$/, '');

            return `${mantissaFormatted} × 10^${exponent}`;
        }

        return num.toString();
    };

    const handleEquals = () => {
        evaluateExpression();
    };

    // Themes
    const colors = isDark
        ? {
            bg: '#1a1a1a',
            display: '#2a2a2a',
            text: '#ffffff',
            buttonBg: '#333333',
            buttonOperator: '#ff9500',
            buttonEquals: '#34c759',
        }
        : {
            bg: '#f5f5f5',
            display: '#ffffff',
            text: '#000000',
            buttonBg: '#e0e0e0',
            buttonOperator: '#ff9500',
            buttonEquals: '#34c759',
        };

    const theme = StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: colors.bg,
        },
        display: {
            backgroundColor: colors.display,
            marginBottom: 5,
        },
        expressionText: {
            color: colors.text,
            textAlign: 'right',
            marginBottom: 10,
            minHeight: 30,
        },
        resultText: {
            color: colors.text,
            fontWeight: 'bold',
            textAlign: 'right',
            minHeight: 40,
        },
        errorText: {
            color: '#ff3b30',
            fontWeight: '600',
            textAlign: 'right',
            minHeight: 40,
            lineHeight: 18,
        },
        button: {
            backgroundColor: colors.buttonBg,
            borderRadius: 10,
            justifyContent: 'center',
            alignItems: 'center',
        },
        buttonText: {
            color: colors.text,
            fontWeight: '600',
        },
        operatorButton: {
            backgroundColor: colors.buttonOperator,
        },
        operatorButtonText: {
            color: '#ffffff',
        },
        equalsButton: {
            backgroundColor: colors.buttonEquals,
        },
        equalsButtonText: {
            color: '#ffffff',
        },
    });

    // Button Grid Data
    const normalButtons = [
        ['AC', 'C', '⌫', '^'],
        ['(', ')', 'sqrt', '+'],
        ['7', '8', '9', '/'],
        ['4', '5', '6', '*'],
        ['1', '2', '3', '-'],
        ['0', '.', '%', '='],
    ];

    const scientificButtons = [
        ['AC', 'C', '⌫', '1/x'],
        ['sin', 'sin⁻¹', 'cos', 'cos⁻¹'],
        ['tan', 'tan⁻¹', 'π', 'e'],
        ['ⁿ√', 'e^(', 'C(n,r)', 'P(n,r)'],
        ['(', ')', '^', '/'],
        ['sqrt', 'log', 'ln', '*'],
        ['7', '8', '9', '-'],
        ['4', '5', '6', '+'],
        ['1', '2', '3', '!'],
        ['0', '.', ',', '='],
    ];

    const buttons = isScientific ? scientificButtons : normalButtons;

    const handleButtonPress = (btn) => {
        if (btn === '=') {
            handleEquals();
        } else if (btn === 'AC') {
            handleAllClear();
        } else if (btn === 'C') {
            handleClear();
        } else if (btn === '⌫') {
            handleBackspace();
        } else if (btn === '.') {
            handleDecimal();
        } else if (btn === ',') {
            handleComma();
        } else if (btn === '%') {
            handlePercentage();
        } else if (btn === '!') {
            handleFactorial();
        } else if (btn === '1/x') {
            handleReciprocal();
        } else if (btn === 'π') {
            handlePi();
        } else if (btn === 'e' && isScientific) {
            handleE();
        } else if (btn === 'ln') {
            handleNaturalLog();
        } else if (btn === 'sin⁻¹') {
            handleArcsin();
        } else if (btn === 'cos⁻¹') {
            handleArccos();
        } else if (btn === 'tan⁻¹') {
            handleArctan();
        } else if (btn === 'ⁿ√') {
            handleNthRoot();
        } else if (btn === 'e^(') {
            handleExpE();
        } else if (btn === 'C(n,r)') {
            handleNCr();
        } else if (btn === 'P(n,r)') {
            handleNPr();
        } else if (['+', '-', '*', '/', '^'].includes(btn)) {
            handleOperator(btn);
        } else if (['sin', 'cos', 'tan', 'sqrt', 'log', '(', ')'].includes(btn)) {
            handleScientificFunction(btn);
        } else if (/^[0-9]$/.test(btn)) {
            handleNumberPress(btn);
        }
    };

    const getButtonStyle = (btn) => {
        let styles = [theme.button];
        let textStyles = [theme.buttonText];

        if (['+', '-', '*', '/', '^', '%'].includes(btn)) {
            styles.push(theme.operatorButton);
            textStyles.push(theme.operatorButtonText);
        }

        if (btn === '=') {
            styles.push(theme.equalsButton);
            textStyles.push(theme.equalsButtonText);
        }

        if (btn === 'AC') {
            // Red color for All Clear
            styles.push({
                backgroundColor: '#ff3b30',
            });
            textStyles.push(theme.operatorButtonText);
        }

        if (btn === 'C' || btn === '⌫') {
            styles.push(theme.operatorButton);
            textStyles.push(theme.operatorButtonText);
        }

        if (['!', 'ln', 'log', 'sqrt', '1/x', '(', ')', 'sin', 'cos', 'tan', 'sin⁻¹', 'cos⁻¹', 'tan⁻¹', 'π', 'e', 'ⁿ√', 'e^(', 'C(n,r)', 'P(n,r)'].includes(btn)) {
            styles.push(theme.operatorButton);
            textStyles.push(theme.operatorButtonText);
        }

        return [styles, textStyles];
    };

    const screenWidth = Dimensions.get('window').width;
    const screenHeight = Dimensions.get('window').height;
    
    // Responsive breakpoints
    const isSmallScreen = screenWidth < 375;
    const isMediumScreen = screenWidth >= 375 && screenWidth < 768;
    const isLargeScreen = screenWidth >= 768;
    
    // Responsive font sizes
    const responsiveFontSizes = {
        displayExpression: isSmallScreen ? 18 : isMediumScreen ? 24 : 28,
        displayResult: isSmallScreen ? 24 : isMediumScreen ? 32 : 40,
        buttonText: isSmallScreen ? 14 : isMediumScreen ? 18 : 22,
        topBarText: isSmallScreen ? 12 : isMediumScreen ? 14 : 16,
        errorText: isSmallScreen ? 12 : 14,
    };
    
    // Responsive padding
    const responsivePadding = {
        display: isSmallScreen ? 12 : 20,
        horizontal: isSmallScreen ? 8 : 10,
        vertical: isSmallScreen ? 6 : 8,
        controlPanel: isSmallScreen ? 8 : 15,
        button: isSmallScreen ? 5 : 8,
    };
    
    // Responsive button dimensions
    const buttonWidth = (screenWidth - 50) / 4;
    const buttonHeight = isSmallScreen ? 50 : isMediumScreen ? 60 : 70;
    const buttonMargin = isSmallScreen ? 3 : 5;
    
    // Responsive icon sizes
    const iconSize = isSmallScreen ? 16 : 20;

    return (
        <SafeAreaView style={theme.container}>
            <View style={{ flex: 1 }}>
                {/* Top Bar - Mode and Theme Toggles */}
                <View
                    style={{
                        borderBottomWidth: 1,
                        borderBottomColor: colors.buttonBg,
                        paddingHorizontal: responsivePadding.horizontal,
                        paddingVertical: responsivePadding.vertical,
                        paddingTop: isSmallScreen ? 20 : 30,
                    }}
                >
                {/* Row 1: Mode, RAD/DEG, Theme, History */}
                <View
                    style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: responsivePadding.vertical,
                        flexWrap: 'wrap',
                    }}
                >
                    <TouchableOpacity
                        style={{
                            paddingVertical: responsivePadding.vertical,
                            paddingHorizontal: isSmallScreen ? 10 : 14,
                            backgroundColor: isScientific ? colors.buttonOperator : colors.buttonBg,
                            borderRadius: 10,
                        }}
                        onPress={() => setIsScientific(!isScientific)}
                    >
                        <Text
                            style={{
                                color: isScientific ? '#ffffff' : colors.text,
                                fontWeight: 'bold',
                                fontSize: responsiveFontSizes.topBarText,
                                textAlign: 'center',
                            }}
                        >
                            {isScientific ? 'Scientific' : 'Normal'}
                        </Text>
                        <Text
                            style={{
                                color: isScientific ? '#ffffff' : colors.text,
                                fontWeight: '400',
                                fontSize: isSmallScreen ? 8 : 10,
                                textAlign: 'center',
                                opacity: 0.8,
                            }}
                        >
                            {isScientific ? '→ Normal' : '→ Scientific'}
                        </Text>
                    </TouchableOpacity>

                    {isScientific && (
                        <TouchableOpacity
                            style={{
                                paddingVertical: responsivePadding.vertical,
                                paddingHorizontal: isSmallScreen ? 10 : 14,
                                backgroundColor: isRadian ? colors.buttonOperator : colors.buttonBg,
                                borderRadius: 10,
                            }}
                            onPress={() => setIsRadian(!isRadian)}
                        >
                            <Text
                                style={{
                                    color: isRadian ? '#ffffff' : colors.text,
                                    fontWeight: 'bold',
                                    fontSize: responsiveFontSizes.topBarText,
                                }}
                            >
                                {isRadian ? 'RAD' : 'DEG'}
                            </Text>
                        </TouchableOpacity>
                    )}

                    <TouchableOpacity
                        style={{
                            paddingVertical: responsivePadding.vertical,
                            paddingHorizontal: isSmallScreen ? 10 : 14,
                            backgroundColor: colors.buttonBg,
                            borderRadius: 10,
                        }}
                        onPress={() => setIsDark(!isDark)}
                    >
                        <Text style={{ color: colors.text, fontWeight: '600', fontSize: iconSize }}>
                            {isDark ? '🌙' : '☀️'}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={{
                            paddingVertical: responsivePadding.vertical,
                            paddingHorizontal: isSmallScreen ? 10 : 14,
                            backgroundColor: showHistoryPanel ? colors.buttonOperator : colors.buttonBg,
                            borderRadius: 10,
                        }}
                        onPress={() => setShowHistoryPanel(!showHistoryPanel)}
                    >
                        <Text style={{ color: showHistoryPanel ? '#ffffff' : colors.text, fontWeight: '600', fontSize: iconSize }}>📋</Text>
                    </TouchableOpacity>
                </View>

                {/* Row 2: Check buttons */}
                <View
                    style={{
                        flexDirection: 'row',
                        justifyContent: 'space-between',
                        gap: responsivePadding.button,
                    }}
                >
                    <TouchableOpacity
                        style={{
                            flex: 1,
                            paddingVertical: responsivePadding.vertical,
                            backgroundColor: historyIndex < history.length - 1 ? colors.buttonOperator : colors.buttonBg,
                            borderRadius: 10,
                            opacity: history.length > 0 ? 1 : 0.5,
                        }}
                        onPress={goBackHistory}
                        disabled={history.length === 0}
                    >
                        <Text style={{
                            color: (historyIndex < history.length - 1 && history.length > 0) ? '#ffffff' : colors.text,
                            fontWeight: 'bold',
                            fontSize: responsiveFontSizes.topBarText,
                            textAlign: 'center',
                        }}>
                            ← check
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={{
                            flex: 1,
                            paddingVertical: responsivePadding.vertical,
                            backgroundColor: historyIndex >= 0 ? colors.buttonOperator : colors.buttonBg,
                            borderRadius: 10,
                            opacity: historyIndex >= 0 ? 1 : 0.5,
                        }}
                        onPress={goForwardHistory}
                        disabled={historyIndex < 0}
                    >
                        <Text style={{
                            color: (historyIndex >= 0) ? '#ffffff' : colors.text,
                            fontWeight: 'bold',
                            fontSize: responsiveFontSizes.topBarText,
                            textAlign: 'center',
                        }}>
                            check →
                        </Text>
                    </TouchableOpacity>
                </View>
                </View>

                {/* Display Screen */}
                <TouchableOpacity
                    onPress={() => {
                        setShowEditMode(!showEditMode);
                        setCursorPos(expression.length);
                    }}
                    style={[theme.display, { padding: responsivePadding.display }]}
                >
                    <Text style={{ color: colors.text, fontSize: responsiveFontSizes.topBarText, opacity: 0.7, marginBottom: 8 }}>
                        {isScientific ? 'Scientific Mode' : 'Normal Mode'}
                    </Text>
                    {history.length > 0 && (
                        <Text style={{ ...theme.expressionText, opacity: 0.6, fontSize: responsiveFontSizes.topBarText }} numberOfLines={1}>
                            {history[0].expression} = {history[0].result}
                        </Text>
                    )}
                    {showEditMode && expression ? (
                        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' }}>
                            <Text style={{ ...theme.expressionText, fontSize: responsiveFontSizes.displayExpression }}>
                                {expression.substring(0, cursorPos)}
                                <Text style={{ color: '#ff9500', fontWeight: 'bold', fontSize: isSmallScreen ? 20 : 24 }}>|</Text>
                                {expression.substring(cursorPos)}
                            </Text>
                        </View>
                    ) : (
                        <Text style={[theme.expressionText, { fontSize: responsiveFontSizes.displayExpression }]} numberOfLines={3}>
                            {expression || '0'}
                        </Text>
                    )}
                    <Text style={[result.includes('Error') ? theme.errorText : theme.resultText, { fontSize: result.includes('Error') ? responsiveFontSizes.errorText : responsiveFontSizes.displayResult }]} numberOfLines={3}>
                        {result}
                    </Text>
                </TouchableOpacity>

                {/* Character Edit Mode with Arrow Navigation */}
                {showEditMode && expression && (
                    <View
                        style={{
                            backgroundColor: colors.display,
                            borderBottomWidth: 1,
                            borderBottomColor: colors.buttonBg,
                            paddingHorizontal: responsivePadding.controlPanel,
                            paddingVertical: responsivePadding.vertical,
                            gap: 8,
                        }}
                    >
                        <Text style={{ color: colors.text, fontSize: responsiveFontSizes.topBarText, opacity: 0.7 }}>
                            Cursor Position: {cursorPos} / {expression.length}
                        </Text>

                        {/* Arrow Navigation */}
                        <View style={{ flexDirection: 'row', gap: responsivePadding.button, marginBottom: 10 }}>
                            <TouchableOpacity
                                onPress={() => moveLeftByToken()}
                                style={{
                                    paddingVertical: responsivePadding.vertical,
                                    paddingHorizontal: isSmallScreen ? 10 : 12,
                                    backgroundColor: colors.buttonOperator,
                                    borderRadius: 8,
                                }}
                            >
                                <Text style={{ color: '#ffffff', fontWeight: 'bold', fontSize: responsiveFontSizes.topBarText }}>← Left</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => moveRightByToken()}
                                style={{
                                    paddingVertical: responsivePadding.vertical,
                                    paddingHorizontal: isSmallScreen ? 10 : 12,
                                    backgroundColor: colors.buttonOperator,
                                    borderRadius: 8,
                                }}
                            >
                                <Text style={{ color: '#ffffff', fontWeight: 'bold', fontSize: responsiveFontSizes.topBarText }}>Right →</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={{ flexDirection: 'row', gap: responsivePadding.button }}>
                            <TouchableOpacity
                                onPress={() => deleteTokenAtCursor()}
                                style={{
                                    paddingVertical: responsivePadding.vertical,
                                    paddingHorizontal: isSmallScreen ? 12 : 15,
                                    backgroundColor: colors.buttonOperator,
                                    borderRadius: 8,
                                }}
                            >
                                <Text style={{ color: '#ffffff', fontWeight: '600', fontSize: responsiveFontSizes.topBarText }}>Delete</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                onPress={() => setShowEditMode(false)}
                                style={{
                                    paddingVertical: responsivePadding.vertical,
                                    paddingHorizontal: isSmallScreen ? 12 : 15,
                                    backgroundColor: colors.buttonBg,
                                    borderRadius: 8,
                                }}
                            >
                                <Text style={{ color: colors.text, fontWeight: '600', fontSize: responsiveFontSizes.topBarText }}>Done</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                )}

                {/* History Panel */}
                {showHistoryPanel && (
                    <View
                        style={{
                            backgroundColor: colors.display,
                            borderBottomWidth: 1,
                            borderBottomColor: colors.buttonBg,
                            maxHeight: isSmallScreen ? 120 : 150,
                        }}
                    >
                        <View
                            style={{
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                paddingHorizontal: responsivePadding.controlPanel,
                                paddingVertical: responsivePadding.vertical,
                                borderBottomWidth: 1,
                                borderBottomColor: colors.buttonBg,
                            }}
                        >
                            <Text style={{ color: colors.text, fontWeight: 'bold', fontSize: isSmallScreen ? 12 : 14 }}>
                                History ({history.length})
                            </Text>
                        </View>
                        <ScrollView
                            style={{ paddingHorizontal: responsivePadding.controlPanel, paddingVertical: responsivePadding.vertical }}
                            nestedScrollEnabled={true}
                        >
                            {history.length > 0 ? (
                                history.map((item, index) => (
                                    <Text
                                        key={index}
                                        style={{
                                            color: colors.text,
                                            fontSize: isSmallScreen ? 10 : 12,
                                            paddingVertical: 4,
                                            borderBottomWidth: 0.5,
                                            borderBottomColor: colors.buttonBg,
                                        }}
                                    >
                                        {item.expression} = {item.result}
                                    </Text>
                                ))
                            ) : (
                                <Text style={{ color: colors.text, opacity: 0.5, fontSize: isSmallScreen ? 10 : 12 }}>
                                    No history yet
                                </Text>
                            )}
                        </ScrollView>
                    </View>
                )}

                {/* Button Grid */}
                <ScrollView
                    style={{ flex: 1, paddingHorizontal: responsivePadding.horizontal, paddingTop: 0, paddingBottom: 40 }}
                    scrollEnabled={true}
                >
                    {buttons.map((row, rowIndex) => (
                        <View
                            key={`row-${rowIndex}`}
                            style={{
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                marginBottom: buttonMargin,
                            }}
                        >
                            {row.map((btn, btnIndex) => {
                                // Skip rendering empty buttons
                                if (!btn) return null;

                                const [buttonStyles, textStyles] = getButtonStyle(btn);
                                return (
                                    <TouchableOpacity
                                        key={`btn-${rowIndex}-${btnIndex}`}
                                        style={[
                                            ...buttonStyles,
                                            {
                                                width: buttonWidth,
                                                height: buttonHeight,
                                                margin: buttonMargin,
                                            },
                                        ]}
                                        onPress={() => handleButtonPress(btn)}
                                        activeOpacity={0.7}
                                    >
                                        <Text style={[textStyles, { fontSize: responsiveFontSizes.buttonText }]}>{btn}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    ))}
                </ScrollView>
            </View>
        </SafeAreaView>
    );
}
