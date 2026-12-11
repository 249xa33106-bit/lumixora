// Test the JS math solver implementation
const { solveLinearSystem, solveSingleLinearEquation, solveQuadraticEquation, analyzeDoubt } = require('../src/components/Lumina3DClassroom/LuminaKnowledgeEngine.js');

console.log("Testing A+B=4, A+2B=8 FIND A & B:");
const res1 = analyzeDoubt("A+B=4, A+2B=8 FIND A & B");
console.log("Subject:", res1.subject);
console.log("Title:", res1.title);
console.log("Primary Formula:", res1.primaryFormula);
console.log("Steps:\n", res1.steps.join("\n"));
console.log("Boxed Conclusion:", res1.boxedConclusion);
console.log("Diagram Type:", res1.diagramType);
console.log("Spoken Explanation:\n", res1.spokenExplanation);
