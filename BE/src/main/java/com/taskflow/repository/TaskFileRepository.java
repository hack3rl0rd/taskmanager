package com.taskflow.repository;

import com.taskflow.entity.TaskFile;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TaskFileRepository extends MongoRepository<TaskFile, String> {
    List<TaskFile> findByTaskId(String taskId);
    void deleteByTaskId(String taskId);
}
