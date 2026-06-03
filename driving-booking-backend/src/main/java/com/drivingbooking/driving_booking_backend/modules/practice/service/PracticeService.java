package com.drivingbooking.driving_booking_backend.modules.practice.service;

import com.drivingbooking.driving_booking_backend.common.api.ErrorCode;
import com.drivingbooking.driving_booking_backend.common.api.PageResponse;
import com.drivingbooking.driving_booking_backend.common.exception.BusinessException;
import com.drivingbooking.driving_booking_backend.common.util.PageQuery;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.AppSettingEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.MockExamRecordEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.QuestionBankEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.QuestionPracticeRecordEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.entity.StudentProfileEntity;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.AppSettingMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.MockExamRecordMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.QuestionBankMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.QuestionPracticeRecordMapper;
import com.drivingbooking.driving_booking_backend.infra.persistence.mapper.StudentProfileMapper;
import com.drivingbooking.driving_booking_backend.modules.practice.dto.CreateMockExamRequest;
import com.drivingbooking.driving_booking_backend.modules.practice.dto.CreateQuestionRequest;
import com.drivingbooking.driving_booking_backend.modules.practice.dto.ExamPassScoreDto;
import com.drivingbooking.driving_booking_backend.modules.practice.dto.MockExamAnswerItemRequest;
import com.drivingbooking.driving_booking_backend.modules.practice.dto.MockExamDto;
import com.drivingbooking.driving_booking_backend.modules.practice.dto.MockExamSubmitResponse;
import com.drivingbooking.driving_booking_backend.modules.practice.dto.MockExamWrongQuestionDto;
import com.drivingbooking.driving_booking_backend.modules.practice.dto.PracticeQuestionsResponse;
import com.drivingbooking.driving_booking_backend.modules.practice.dto.QuestionDto;
import com.drivingbooking.driving_booking_backend.modules.practice.dto.SubmitMockExamRequest;
import com.drivingbooking.driving_booking_backend.modules.practice.dto.SubmitPracticeRecordRequest;
import com.drivingbooking.driving_booking_backend.modules.practice.dto.SubmitPracticeRecordResponse;
import com.drivingbooking.driving_booking_backend.modules.practice.dto.UpdateQuestionRequest;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PracticeService {
    private static final String EXAM_PASS_SCORE_KEY = "practice.exam_pass_score";
    private static final int PRACTICE_MODE_ORDER = 1;
    private static final int PRACTICE_MODE_RANDOM = 2;
    private static final int PRACTICE_MODE_WRONG = 3;

    private static final int EXAM_STATUS_ONGOING = 1;
    private static final int EXAM_STATUS_SUBMITTED = 2;
    private static final int EXAM_DEFAULT_QUESTION_COUNT = 100;
    private static final int EXAM_DEFAULT_DURATION = 2700;
    private static final int EXAM_TOTAL_SCORE = 100;
    private static final int DEFAULT_PASS_SCORE = 90;

    private final AppSettingMapper appSettingMapper;
    private final QuestionBankMapper questionBankMapper;
    private final QuestionPracticeRecordMapper questionPracticeRecordMapper;
    private final MockExamRecordMapper mockExamRecordMapper;
    private final StudentProfileMapper studentProfileMapper;
    private final ObjectMapper objectMapper;

    public PracticeService(
            AppSettingMapper appSettingMapper,
            QuestionBankMapper questionBankMapper,
            QuestionPracticeRecordMapper questionPracticeRecordMapper,
            MockExamRecordMapper mockExamRecordMapper,
            StudentProfileMapper studentProfileMapper,
            ObjectMapper objectMapper) {
        this.appSettingMapper = appSettingMapper;
        this.questionBankMapper = questionBankMapper;
        this.questionPracticeRecordMapper = questionPracticeRecordMapper;
        this.mockExamRecordMapper = mockExamRecordMapper;
        this.studentProfileMapper = studentProfileMapper;
        this.objectMapper = objectMapper;
    }

    public ExamPassScoreDto getExamPassScore() {
        return ExamPassScoreDto.builder()
                .passScore(readExamPassScore())
                .build();
    }

    @Transactional
    public ExamPassScoreDto updateExamPassScore(Integer passScore) {
        if (passScore == null || passScore < 1 || passScore > 100) {
            throw BusinessException.of(ErrorCode.VALIDATION_ERROR, "模拟考分数线必须在1到100之间");
        }
        AppSettingEntity current = appSettingMapper.findByKey(EXAM_PASS_SCORE_KEY);
        if (current == null) {
            AppSettingEntity entity = new AppSettingEntity();
            entity.setConfigKey(EXAM_PASS_SCORE_KEY);
            entity.setConfigValue(String.valueOf(passScore));
            appSettingMapper.insert(entity);
        } else {
            appSettingMapper.updateValue(EXAM_PASS_SCORE_KEY, String.valueOf(passScore));
        }
        return getExamPassScore();
    }

    public PageResponse<QuestionDto> queryAdminQuestions(
            Integer subjectType,
            Long chapterId,
            Integer questionType,
            Integer status,
            String keyword,
            Integer pageNo,
            Integer pageSize) {
        int safePageNo = PageQuery.safePageNo(pageNo);
        int safePageSize = PageQuery.safePageSize(pageSize);
        int offset = PageQuery.offset(safePageNo, safePageSize);
        List<QuestionDto> list = questionBankMapper
                .queryAdminPage(subjectType, chapterId, questionType, status, keyword, offset, safePageSize)
                .stream()
                .map(this::toQuestionDto)
                .collect(Collectors.toList());
        long total = questionBankMapper.countAdminPage(subjectType, chapterId, questionType, status, keyword);
        return PageResponse.of(list, safePageNo, safePageSize, total);
    }

    @Transactional
    public QuestionDto createQuestion(CreateQuestionRequest request) {
        rejectLocalMediaPath(request.getImageUrl());
        QuestionBankEntity entity = new QuestionBankEntity();
        entity.setQuestionType(request.getQuestionType());
        entity.setSubjectType(request.getSubjectType());
        entity.setChapterId(request.getChapterId());
        entity.setDifficultyLevel(request.getDifficultyLevel() == null ? 1 : request.getDifficultyLevel());
        entity.setContent(request.getContent());
        entity.setOptionA(request.getOptionA());
        entity.setOptionB(request.getOptionB());
        entity.setOptionC(request.getOptionC());
        entity.setOptionD(request.getOptionD());
        entity.setCorrectAnswer(request.getCorrectAnswer());
        entity.setExplanation(request.getExplanation());
        entity.setImageUrl(request.getImageUrl());
        entity.setStatus(request.getStatus() == null ? 1 : request.getStatus());
        questionBankMapper.insert(entity);
        return toQuestionDto(questionBankMapper.findById(entity.getId()));
    }

    @Transactional
    public QuestionDto updateQuestion(Long id, UpdateQuestionRequest request) {
        QuestionBankEntity current = questionBankMapper.findById(id);
        if (current == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "题目不存在");
        }
        rejectLocalMediaPath(request.getImageUrl());
        QuestionBankEntity update = new QuestionBankEntity();
        update.setId(id);
        update.setQuestionType(request.getQuestionType());
        update.setSubjectType(request.getSubjectType());
        update.setChapterId(request.getChapterId());
        update.setDifficultyLevel(request.getDifficultyLevel());
        update.setContent(request.getContent());
        update.setOptionA(request.getOptionA());
        update.setOptionB(request.getOptionB());
        update.setOptionC(request.getOptionC());
        update.setOptionD(request.getOptionD());
        update.setCorrectAnswer(request.getCorrectAnswer());
        update.setExplanation(request.getExplanation());
        update.setImageUrl(request.getImageUrl());
        update.setStatus(request.getStatus());
        questionBankMapper.update(update);
        return toQuestionDto(questionBankMapper.findById(id));
    }

    @Transactional
    public Map<String, Object> updateQuestionStatus(Long id, Integer status) {
        QuestionBankEntity current = questionBankMapper.findById(id);
        if (current == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "题目不存在");
        }
        questionBankMapper.updateStatus(id, status);
        Map<String, Object> result = new HashMap<>();
        result.put("id", id);
        result.put("status", status);
        result.put("updatedAt", LocalDateTime.now());
        return result;
    }

    public PracticeQuestionsResponse practiceQuestions(
            Integer subjectType,
            Integer practiceMode,
            Long chapterId,
            Long lastQuestionId,
            Integer pageSize,
            Long studentUserId) {
        mustGetStudent(studentUserId);
        int size = pageSize == null || pageSize <= 0 ? 20 : Math.min(pageSize, 100);
        List<QuestionBankEntity> questions;
        if (practiceMode != null && practiceMode == PRACTICE_MODE_RANDOM) {
            questions = questionBankMapper.queryRandomQuestions(subjectType, chapterId, size);
        } else if (practiceMode != null && practiceMode == PRACTICE_MODE_WRONG) {
            StudentProfileEntity student = mustGetStudent(studentUserId);
            questions = questionBankMapper.queryWrongQuestions(student.getId(), subjectType, chapterId, 0, size);
        } else {
            questions = questionBankMapper.queryPracticeQuestions(subjectType, chapterId, lastQuestionId, size);
            if (questions.isEmpty() && lastQuestionId != null) {
                questions = questionBankMapper.queryPracticeQuestions(subjectType, chapterId, null, size);
            }
        }
        return PracticeQuestionsResponse.builder()
                .questions(questions.stream().map(this::toQuestionDto).collect(Collectors.toList()))
                .build();
    }

    @Transactional
    public SubmitPracticeRecordResponse submitPracticeRecord(Long studentUserId, SubmitPracticeRecordRequest request) {
        StudentProfileEntity student = mustGetStudent(studentUserId);
        QuestionBankEntity question = questionBankMapper.findById(request.getQuestionId());
        if (question == null || question.getStatus() == null || question.getStatus() != 1) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "题目不存在");
        }
        int isCorrect = normalizeAnswer(request.getStudentAnswer()).equals(normalizeAnswer(question.getCorrectAnswer())) ? 1 : 0;

        QuestionPracticeRecordEntity record = new QuestionPracticeRecordEntity();
        record.setStudentId(student.getId());
        record.setQuestionId(question.getId());
        record.setPracticeMode(request.getPracticeMode());
        record.setStudentAnswer(request.getStudentAnswer());
        record.setIsCorrect(isCorrect);
        record.setSpendSeconds(request.getSpendSeconds());
        record.setAnswerTime(LocalDateTime.now());
        questionPracticeRecordMapper.insert(record);

        return SubmitPracticeRecordResponse.builder()
                .recordId(record.getId())
                .isCorrect(isCorrect)
                .correctAnswer(question.getCorrectAnswer())
                .explanation(question.getExplanation())
                .build();
    }

    public PageResponse<QuestionDto> wrongQuestions(
            Long studentUserId,
            Integer subjectType,
            Long chapterId,
            Integer pageNo,
            Integer pageSize) {
        StudentProfileEntity student = mustGetStudent(studentUserId);
        int safePageNo = PageQuery.safePageNo(pageNo);
        int safePageSize = PageQuery.safePageSize(pageSize);
        int offset = PageQuery.offset(safePageNo, safePageSize);
        List<QuestionDto> list = questionBankMapper
                .queryWrongQuestions(student.getId(), subjectType, chapterId, offset, safePageSize)
                .stream()
                .map(this::toQuestionDto)
                .collect(Collectors.toList());
        long total = questionBankMapper.countWrongQuestions(student.getId(), subjectType, chapterId);
        return PageResponse.of(list, safePageNo, safePageSize, total);
    }

    @Transactional
    public MockExamDto createMockExam(Long studentUserId, CreateMockExamRequest request) {
        StudentProfileEntity student = mustGetStudent(studentUserId);
        int questionCount = request.getQuestionCount() == null || request.getQuestionCount() <= 0
                ? EXAM_DEFAULT_QUESTION_COUNT
                : Math.min(request.getQuestionCount(), 100);
        int duration = request.getDurationSeconds() == null || request.getDurationSeconds() <= 0
                ? EXAM_DEFAULT_DURATION
                : request.getDurationSeconds();
        List<QuestionDto> questions = questionBankMapper
                .queryRandomQuestions(request.getSubjectType(), null, questionCount)
                .stream()
                .map(this::toQuestionDto)
                .collect(Collectors.toList());
        if (questions.isEmpty()) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "当前科目暂无可用题目");
        }
        questions.sort(Comparator.comparing(QuestionDto::getId));

        MockExamRecordEntity exam = new MockExamRecordEntity();
        exam.setStudentId(student.getId());
        exam.setSubjectType(request.getSubjectType());
        exam.setStartTime(LocalDateTime.now());
        exam.setSubmitTime(null);
        exam.setDurationSeconds(duration);
        exam.setTotalScore(EXAM_TOTAL_SCORE);
        exam.setObtainedScore(0);
        exam.setIsPassed(0);
        exam.setExamStatus(EXAM_STATUS_ONGOING);
        exam.setQuestionCount(questions.size());
        exam.setQuestionsJson(writeJson(questions));
        exam.setAnswersJson(null);
        exam.setWrongQuestionsJson(null);
        mockExamRecordMapper.insert(exam);

        MockExamDto dto = new MockExamDto();
        dto.setExamId(exam.getId());
        dto.setSubjectType(exam.getSubjectType());
        dto.setStartTime(exam.getStartTime());
        dto.setSubmitTime(null);
        dto.setDurationSeconds(exam.getDurationSeconds());
        dto.setTotalScore(exam.getTotalScore());
        dto.setObtainedScore(exam.getObtainedScore());
        dto.setIsPassed(exam.getIsPassed());
        dto.setExamStatus(exam.getExamStatus());
        dto.setQuestions(questions);
        return dto;
    }

    public MockExamDto getMockExam(Long studentUserId, Long examId) {
        StudentProfileEntity student = mustGetStudent(studentUserId);
        MockExamRecordEntity exam = mockExamRecordMapper.findById(examId);
        if (exam == null || !student.getId().equals(exam.getStudentId())) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "考试记录不存在");
        }
        return toMockExamDto(exam);
    }

    @Transactional
    public MockExamSubmitResponse submitMockExam(Long studentUserId, Long examId, SubmitMockExamRequest request) {
        StudentProfileEntity student = mustGetStudent(studentUserId);
        MockExamRecordEntity exam = mockExamRecordMapper.findByIdForUpdate(examId);
        if (exam == null || !student.getId().equals(exam.getStudentId())) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "考试记录不存在");
        }
        if (exam.getExamStatus() != EXAM_STATUS_ONGOING) {
            throw BusinessException.of(ErrorCode.INVALID_STATE, "试卷已交卷");
        }

        List<QuestionDto> questionSnapshot = readQuestions(exam.getQuestionsJson());
        Map<Long, QuestionDto> questionMap = questionSnapshot.stream()
                .collect(Collectors.toMap(QuestionDto::getId, q -> q, (a, b) -> a));

        int correct = 0;
        List<MockExamWrongQuestionDto> wrong = new ArrayList<>();
        for (MockExamAnswerItemRequest answer : request.getAnswers()) {
            QuestionDto question = questionMap.get(answer.getQuestionId());
            if (question == null) {
                continue;
            }
            boolean ok = normalizeAnswer(answer.getStudentAnswer()).equals(normalizeAnswer(question.getCorrectAnswer()));
            if (ok) {
                correct++;
            } else {
                MockExamWrongQuestionDto wrongItem = new MockExamWrongQuestionDto();
                wrongItem.setQuestionId(question.getId());
                wrongItem.setCorrectAnswer(question.getCorrectAnswer());
                wrongItem.setStudentAnswer(answer.getStudentAnswer());
                wrongItem.setExplanation(question.getExplanation());
                wrong.add(wrongItem);
            }
        }

        int totalCount = questionSnapshot.isEmpty() ? 1 : questionSnapshot.size();
        int obtainedScore = (int) Math.round(correct * EXAM_TOTAL_SCORE * 1.0 / totalCount);
        int passed = obtainedScore >= readExamPassScore() ? 1 : 0;
        LocalDateTime submitTime = LocalDateTime.now();

        exam.setSubmitTime(submitTime);
        exam.setObtainedScore(obtainedScore);
        exam.setIsPassed(passed);
        exam.setExamStatus(EXAM_STATUS_SUBMITTED);
        exam.setAnswersJson(writeJson(request.getAnswers()));
        exam.setWrongQuestionsJson(writeJson(wrong));
        mockExamRecordMapper.updateSubmit(exam);

        return MockExamSubmitResponse.builder()
                .examId(examId)
                .obtainedScore(obtainedScore)
                .totalScore(EXAM_TOTAL_SCORE)
                .isPassed(passed)
                .wrongQuestions(wrong)
                .build();
    }

    public PageResponse<MockExamDto> history(Long studentUserId, Integer subjectType, Integer pageNo, Integer pageSize) {
        StudentProfileEntity student = mustGetStudent(studentUserId);
        int safePageNo = PageQuery.safePageNo(pageNo);
        int safePageSize = PageQuery.safePageSize(pageSize);
        int offset = PageQuery.offset(safePageNo, safePageSize);
        List<MockExamDto> list = mockExamRecordMapper
                .queryHistory(student.getId(), subjectType, offset, safePageSize)
                .stream()
                .map(this::toMockExamSummaryDto)
                .collect(Collectors.toList());
        long total = mockExamRecordMapper.countHistory(student.getId(), subjectType);
        return PageResponse.of(list, safePageNo, safePageSize, total);
    }

    private StudentProfileEntity mustGetStudent(Long studentUserId) {
        StudentProfileEntity student = studentProfileMapper.findByUserId(studentUserId);
        if (student == null) {
            throw BusinessException.of(ErrorCode.NOT_FOUND, "学员档案不存在");
        }
        return student;
    }

    private int readExamPassScore() {
        AppSettingEntity setting = appSettingMapper.findByKey(EXAM_PASS_SCORE_KEY);
        if (setting == null || setting.getConfigValue() == null || setting.getConfigValue().isBlank()) {
            return DEFAULT_PASS_SCORE;
        }
        try {
            int value = Integer.parseInt(setting.getConfigValue());
            return value < 1 || value > 100 ? DEFAULT_PASS_SCORE : value;
        } catch (NumberFormatException ex) {
            return DEFAULT_PASS_SCORE;
        }
    }

    private QuestionDto toQuestionDto(QuestionBankEntity entity) {
        QuestionDto dto = new QuestionDto();
        dto.setId(entity.getId());
        dto.setQuestionType(entity.getQuestionType());
        dto.setSubjectType(entity.getSubjectType());
        dto.setChapterId(entity.getChapterId());
        dto.setDifficultyLevel(entity.getDifficultyLevel());
        dto.setContent(entity.getContent());
        dto.setOptionA(entity.getOptionA());
        dto.setOptionB(entity.getOptionB());
        dto.setOptionC(entity.getOptionC());
        dto.setOptionD(entity.getOptionD());
        dto.setCorrectAnswer(entity.getCorrectAnswer());
        dto.setExplanation(entity.getExplanation());
        dto.setImageUrl(entity.getImageUrl());
        dto.setStatus(entity.getStatus());
        return dto;
    }

    private String normalizeAnswer(String answer) {
        return answer == null ? "" : answer.trim().toUpperCase();
    }

    private String writeJson(Object object) {
        try {
            return objectMapper.writeValueAsString(object);
        } catch (JsonProcessingException e) {
            throw BusinessException.of(ErrorCode.SYSTEM_ERROR, "JSON序列化失败");
        }
    }

    private List<QuestionDto> readQuestions(String json) {
        if (json == null || json.isBlank()) {
            return new ArrayList<>();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<List<QuestionDto>>() {
            });
        } catch (JsonProcessingException e) {
            throw BusinessException.of(ErrorCode.SYSTEM_ERROR, "JSON反序列化失败");
        }
    }

    private MockExamDto toMockExamDto(MockExamRecordEntity exam) {
        MockExamDto dto = new MockExamDto();
        dto.setExamId(exam.getId());
        dto.setSubjectType(exam.getSubjectType());
        dto.setStartTime(exam.getStartTime());
        dto.setSubmitTime(exam.getSubmitTime());
        dto.setDurationSeconds(exam.getDurationSeconds());
        dto.setTotalScore(exam.getTotalScore());
        dto.setObtainedScore(exam.getObtainedScore());
        dto.setIsPassed(exam.getIsPassed());
        dto.setExamStatus(exam.getExamStatus());
        dto.setQuestions(readQuestions(exam.getQuestionsJson()));
        return dto;
    }

    private MockExamDto toMockExamSummaryDto(MockExamRecordEntity exam) {
        MockExamDto dto = new MockExamDto();
        dto.setExamId(exam.getId());
        dto.setSubjectType(exam.getSubjectType());
        dto.setStartTime(exam.getStartTime());
        dto.setSubmitTime(exam.getSubmitTime());
        dto.setDurationSeconds(exam.getDurationSeconds());
        dto.setTotalScore(exam.getTotalScore());
        dto.setObtainedScore(exam.getObtainedScore());
        dto.setIsPassed(exam.getIsPassed());
        dto.setExamStatus(exam.getExamStatus());
        dto.setQuestions(null);
        return dto;
    }

    private void rejectLocalMediaPath(String value) {
        if (value == null || value.isBlank()) {
            return;
        }
        String trimmed = value.trim().replaceAll("^['\\\"]|['\\\"]$", "");
        if (trimmed.matches(".*[A-Za-z]:[\\\\/].*") || trimmed.toLowerCase().startsWith("file://") || trimmed.startsWith("\\\\")) {
            throw BusinessException.of(ErrorCode.VALIDATION_ERROR, "请先上传本地图片，不能直接保存本地文件路径");
        }
    }
}
