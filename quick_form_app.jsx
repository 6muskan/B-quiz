import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { GoogleLogin, googleLogout, useGoogleLogin } from '@react-oauth/google';

export default function QuickFormApp() {
  const [formTitle, setFormTitle] = useState("My First Form");
  const [questions, setQuestions] = useState([{ question: "", type: "text", options: ["", ""], correctAnswer: "" }]);
  const [responses, setResponses] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [viewDashboard, setViewDashboard] = useState(false);
  const [user, setUser] = useState(null);
  const [attempted, setAttempted] = useState(false);
  const [currentScore, setCurrentScore] = useState(0);

  const login = useGoogleLogin({
    onSuccess: tokenResponse => setUser(tokenResponse),
    onError: error => console.log('Login Failed:', error)
  });

  useEffect(() => {
    if (user) {
      setAttempted(false); // reset attempt after login
    }
  }, [user]);

  const handleAddQuestion = () => {
    setQuestions([...questions, { question: "", type: "text", options: ["", ""], correctAnswer: "" }]);
  };

  const handleQuestionChange = (index, value) => {
    const updated = [...questions];
    updated[index].question = value;
    setQuestions(updated);
  };

  const handleTypeChange = (index, type) => {
    const updated = [...questions];
    updated[index].type = type;
    if (type === "mcq" && !updated[index].options) {
      updated[index].options = ["", ""];
    }
    setQuestions(updated);
  };

  const handleOptionChange = (qIdx, optIdx, value) => {
    const updated = [...questions];
    updated[qIdx].options[optIdx] = value;
    setQuestions(updated);
  };

  const handleAddOption = (qIdx) => {
    const updated = [...questions];
    updated[qIdx].options.push("");
    setQuestions(updated);
  };

  const handleCorrectAnswerChange = (index, value) => {
    const updated = [...questions];
    updated[index].correctAnswer = value;
    setQuestions(updated);
  };

  const handleSubmit = () => {
    const emptyResponse = questions.map((q) => ({ question: q.question, answer: "" }));
    setResponses([...responses, { answers: emptyResponse, score: 0 }]);
    setSubmitted(true);
  };

  const handleResponseChange = (qIdx, value) => {
    const all = [...responses];
    const last = all.length - 1;
    const latestResponse = [...all[last].answers];
    latestResponse[qIdx].answer = value;
    all[last].answers = latestResponse;
    setResponses(all);
  };

  const calculateScore = () => {
    let score = 0;
    const latest = responses[responses.length - 1];
    latest.answers.forEach((resp, idx) => {
      if (questions[idx].type === "mcq" && resp.answer === questions[idx].correctAnswer) {
        score += 1;
      }
    });
    const updatedResponses = [...responses];
    updatedResponses[updatedResponses.length - 1].score = score;
    setResponses(updatedResponses);
    setCurrentScore(score);
    setAttempted(true);
  };

  const exportCSV = () => {
    let csv = 'User,Score\n';
    responses.forEach((r, idx) => {
      csv += `User ${idx + 1},${r.score}\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'responses.csv';
    a.click();
  };

  return (
    <div className="max-w-2xl mx-auto p-4 space-y-4 font-mono text-sm bg-[#f9f9f9] border border-black">
      {!user ? (
        <div className="text-center">
          <p className="mb-2">Login to create or access forms</p>
          <Button onClick={() => login()} className="border border-black bg-white text-black">Login with Google</Button>
        </div>
      ) : (
        <>
          <Input 
            placeholder="Form Title" 
            value={formTitle} 
            onChange={(e) => setFormTitle(e.target.value)}
            className="text-2xl border border-black p-2 bg-white"
          />

          {!submitted && !viewDashboard && questions.map((q, idx) => (
            <Card key={idx} className="border border-black bg-white">
              <CardContent className="p-4 space-y-2">
                <Input 
                  placeholder={`Question ${idx + 1}`} 
                  value={q.question}
                  onChange={(e) => handleQuestionChange(idx, e.target.value)}
                  className="border border-black"
                />

                <Select value={q.type} onValueChange={(value) => handleTypeChange(idx, value)}>
                  <SelectTrigger className="w-full border border-black">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text">Text</SelectItem>
                    <SelectItem value="mcq">Multiple Choice</SelectItem>
                    <SelectItem value="paragraph">Paragraph</SelectItem>
                  </SelectContent>
                </Select>

                {q.type === "mcq" && q.options.map((opt, optIdx) => (
                  <Input
                    key={optIdx}
                    placeholder={`Option ${optIdx + 1}`}
                    value={opt}
                    onChange={(e) => handleOptionChange(idx, optIdx, e.target.value)}
                    className="border border-black"
                  />
                ))}
                {q.type === "mcq" && (
                  <>
                    <Button variant="outline" className="border border-black bg-[#eee] text-black" onClick={() => handleAddOption(idx)}>
                      Add Option
                    </Button>
                    <Input
                      placeholder="Correct Answer"
                      value={q.correctAnswer}
                      onChange={(e) => handleCorrectAnswerChange(idx, e.target.value)}
                      className="border border-black"
                    />
                  </>
                )}
              </CardContent>
            </Card>
          ))}

          {!submitted && !viewDashboard && (
            <div className="flex gap-4">
              <Button className="border border-black bg-[#ddd] text-black" onClick={handleAddQuestion}>Add Question</Button>
              <Button variant="outline" className="border border-black bg-[#eee] text-black" onClick={handleSubmit}>Submit Form</Button>
              <Button variant="ghost" className="underline text-blue-600" onClick={() => setViewDashboard(true)}>View Dashboard</Button>
            </div>
          )}

          {submitted && !viewDashboard && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Fill out the form</h2>
              {attempted ? (
                <p className="text-red-500">You have already attempted this form. Refresh the page to try again.</p>
              ) : (
                <>
                  {questions.map((q, idx) => (
                    <div key={idx} className="space-y-1">
                      <label className="block font-medium">{q.question}</label>
                      {q.type === "text" && (
                        <Input onChange={(e) => handleResponseChange(idx, e.target.value)} className="border border-black" />
                      )}
                      {q.type === "paragraph" && (
                        <textarea onChange={(e) => handleResponseChange(idx, e.target.value)} className="w-full border border-black p-2" rows={4} />
                      )}
                      {q.type === "mcq" && (
                        <Select onValueChange={(value) => handleResponseChange(idx, value)}>
                          <SelectTrigger className="w-full border border-black">
                            <SelectValue placeholder="Choose option" />
                          </SelectTrigger>
                          <SelectContent>
                            {q.options.map((opt, i) => (
                              <SelectItem key={i} value={opt}>{opt}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    </div>
                  ))}
                  <Button className="border border-black bg-[#eee] text-black" onClick={calculateScore}>Submit Response</Button>
                </>
              )}
              <Button className="border border-black bg-[#eee] text-black" onClick={() => setSubmitted(false)}>Back to Builder</Button>
            </div>
          )}

          {viewDashboard && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold">Dashboard - Responses</h2>
              {responses.map((respObj, respIdx) => (
                <Card key={respIdx} className="border border-black bg-white">
                  <CardContent className="p-4 space-y-1">
                    <div><strong>User:</strong> {respIdx + 1} | <strong>Score:</strong> {respObj.score}</div>
                    {respObj.answers.map((resp, idx) => (
                      <div key={idx}>
                        <strong>{resp.question}:</strong> {resp.answer || "No answer"}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              ))}
              <Button className="border border-black bg-[#eee] text-black" onClick={exportCSV}>Download CSV</Button>
              <Button className="border border-black bg-[#eee] text-black" onClick={() => setViewDashboard(false)}>Back to Builder</Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
