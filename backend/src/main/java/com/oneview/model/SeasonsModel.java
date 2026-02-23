package com.oneview.model;

import jakarta.persistence.*;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "seasons")
public class SeasonsModel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private int season_number;
    private String name; 

    @ManyToOne
    @JoinColumn(name = "series_id")
    private SeriesModel series;

    @OneToMany(mappedBy = "season", cascade = CascadeType.ALL)
    private List<EpisodesModel> episodes;

    // --- Getters and Setters ---
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public int getSeason_number() { return season_number; }
    public void setSeason_number(int season_number) { this.season_number = season_number; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    // ✅ CRITICAL FIX: Put @JsonIgnore HERE on the getter
    @JsonIgnore
    public SeriesModel getSeries() { return series; }
    
    public void setSeries(SeriesModel series) { this.series = series; }

    public List<EpisodesModel> getEpisodes() { return episodes; }
    public void setEpisodes(List<EpisodesModel> episodes) { this.episodes = episodes; }
}