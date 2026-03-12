import React from "react";
import { Question, AnswerValue } from "../../types/models";
import { TextQuestion } from "./TextQuestion";
import { NumberQuestion } from "./NumberQuestion";
import { BooleanQuestion } from "./BooleanQuestion";
import { SingleChoiceQuestion } from "./SingleChoiceQuestion";
import { MultiChoiceQuestion } from "./MultiChoiceQuestion";
import { QuestionType } from "../../types/enums";

interface Props {
  question: Question;
  value: AnswerValue | undefined;
  onChange: (value: AnswerValue) => void;
  error?: string;
}

export const QuestionRenderer = ({
  question,
  value,
  onChange,
  error,
}: Props) => {
  switch (question.type) {
    case QuestionType.TEXT:
      return (
        <TextQuestion
          question={question}
          value={
            (value?.type === QuestionType.TEXT ? value.value : "") as string
          }
          onChange={(v) => onChange({ type: QuestionType.TEXT, value: v })}
          error={error}
        />
      );
    case QuestionType.NUMBER:
      return (
        <NumberQuestion
          question={question}
          value={
            value?.type === QuestionType.NUMBER ? String(value.value ?? "") : ""
          }
          onChange={(v) =>
            onChange({
              type: QuestionType.NUMBER,
              // Keep raw string in value — convert at submit time
              value: v === "" ? ("" as any) : Number(v),
            })
          }
          error={error}
        />
      );
    case QuestionType.BOOLEAN:
      return (
        <BooleanQuestion
          question={question}
          value={value?.type === QuestionType.BOOLEAN ? value.value : false}
          onChange={(v) => onChange({ type: QuestionType.BOOLEAN, value: v })}
        />
      );
    case QuestionType.SINGLE_CHOICE:
      return (
        <SingleChoiceQuestion
          question={question}
          value={value?.type === QuestionType.SINGLE_CHOICE ? value.value : ""}
          onChange={(v) =>
            onChange({ type: QuestionType.SINGLE_CHOICE, value: v })
          }
          error={error}
        />
      );
    case QuestionType.MULTI_CHOICE:
      return (
        <MultiChoiceQuestion
          question={question}
          value={value?.type === QuestionType.MULTI_CHOICE ? value.value : []}
          onChange={(v) =>
            onChange({ type: QuestionType.MULTI_CHOICE, value: v })
          }
          error={error}
        />
      );
    case QuestionType.PHOTO_REQUIRED:
      // Photo is handled at the screen level via photoUris — skip here
      return null;
    default:
      return null;
  }
};
