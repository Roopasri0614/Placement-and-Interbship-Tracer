import React, { Component } from "react";


export class InterviewSimulatorClass extends Component {
  constructor(this.props.first) {
    super(props);

    this.state = {
      isInterviewing: false,
      interviewId: null,
      questions: [],
      currentQuestionIndex: 0,
      score: null,
    };
  }

  componentDidMount() {
    // Load questions from backend (MongoDB)
    this.fetchQuestions();
  }

  fetchQuestions = async () => {
    try {
      const res = await axios.get("http://localhost:5000/questions");
      this.setState({ questions: res.data });
    } catch (error) {
      console.error("Failed to load questions:", error);
    }
  };

  startInterview = async () => {
    try {
      const res = await axios.post("http://localhost:5000/start-interview", {
        user: "Roopa", // you can replace with dynamic user
      });
      this.setState({ isInterviewing: true, interviewId: res.data.interviewId });
    } catch (error) {
      console.error(error);
    }
  };

  stopInterview = async () => {
    const { interviewId } = this.state;
    if (!interviewId) return;

    try {
      const res = await axios.post(`http://localhost:5000/end-interview/${interviewId}`);
      this.setState({ isInterviewing: false, score: res.data.score, interviewId: null });
    } catch (error) {
      console.error(error);
    }
  };

  nextQuestion = () => {
    this.setState((prevState) => ({
      currentQuestionIndex: (prevState.currentQuestionIndex + 1) % prevState.questions.length,
    }));
  };

  render() {
    const { isInterviewing, questions, currentQuestionIndex, score } = this.state;
    const currentQuestion = questions[currentQuestionIndex];

    return (
      <div className="p-6 space-y-6">
        <h1 className="text-3xl font-bold text-white">AI Interview Simulator</h1>

        <button
          onClick={isInterviewing ? this.stopInterview : this.startInterview}
          className={`px-6 py-3 rounded-xl font-semibold ${
            isInterviewing ? "bg-red-500 hover:bg-red-600 text-white" : "bg-blue-500 hover:bg-blue-600 text-white"
          }`}
        >
          {isInterviewing ? "Stop Interview" : "Start Interview"}
        </button>

        {isInterviewing && currentQuestion && (
          <div className="mt-6 p-4 bg-white/10 rounded-xl">
            <p className="text-gray-300 mb-2">Current Question:</p>
            <p className="text-white font-semibold">{currentQuestion.text}</p>

            <button
              onClick={this.nextQuestion}
              className="mt-4 px-4 py-2 bg-purple-500 rounded-lg text-white hover:bg-purple-600"
            >
              Next Question
            </button>
          </div>
        )}

        {score && (
          <div className="mt-6 p-4 bg-white/10 rounded-xl">
            <h2 className="text-xl font-bold text-white mb-2">Scorecard</h2>
            <p className="text-white">Technical: {score.technical}%</p>
            <p className="text-white">Communication: {score.communication}%</p>
            <p className="text-white">Problem Solving: {score.problemSolving}%</p>
          </div>
        )}
      </div>
    );
  }
}
