package com.oneview.Repo;
import com.oneview.model.EpisodesModel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface EpisodeRepo extends JpaRepository<EpisodesModel, Long> {
    List<EpisodesModel> findBySeasonId(Long seasonId);
}