package com.oneview.Repo;
import com.oneview.model.SeasonsModel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface SeasonsRepo extends JpaRepository<SeasonsModel, Long> {
    List<SeasonsModel> findBySeriesId(Long seriesId);
}