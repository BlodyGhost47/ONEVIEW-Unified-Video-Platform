package com.oneview.Service;

import com.oneview.Repo.EpisodeRepo;
import com.oneview.Repo.SeasonsRepo;
import com.oneview.Repo.SeriesRepo;
import com.oneview.model.EpisodesModel; // ✅ Plural
import com.oneview.model.SeasonsModel;  // ✅ Plural
import com.oneview.model.SeriesModel;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class SeriesService {

    @Autowired
    private SeriesRepo seriesRepo;
    @Autowired
    private SeasonsRepo seasonsRepo; // ✅ Plural Repo
    @Autowired
    private EpisodeRepo episodeRepo; // ✅ Plural Repo

    // --- GET METHODS ---
    public List<SeriesModel> getAllSeries() {
        return seriesRepo.findAll();
    }

    public List<SeasonsModel> getSeasonsBySeriesId(Long seriesId) {
        return seasonsRepo.findBySeriesId(seriesId);
    }

    public List<EpisodesModel> getEpisodesBySeasonId(Long seasonId) {
        return episodeRepo.findBySeasonId(seasonId);
    }

    // --- CREATE METHODS ---
    public SeriesModel createSeries(SeriesModel series) {
        return seriesRepo.save(series);
    }

    public SeasonsModel addSeason(SeasonsModel season) {
        return seasonsRepo.save(season);
    }

    public EpisodesModel addEpisode(EpisodesModel episode) {
        return episodeRepo.save(episode);
    }
}