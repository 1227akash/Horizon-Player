/* SPDX-License-Identifier: AGPL-3.0-or-later */
package app.video.player.ui.browser.music

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.video.player.R
import app.video.player.ui.icons.Icon
import app.video.player.ui.icons.Icons
import java.time.LocalDate
import java.time.LocalTime
import java.time.format.DateTimeFormatter
import java.util.Locale
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

internal data class MusicShelf(
  val key: String,
  val tracks: List<MusicSong>,
  val artists: List<MusicArtist> = emptyList(),
  val mixes: List<Pair<String, List<MusicSong>>> = emptyList(),
  val covers: Map<String, MusicSong> = emptyMap(),
)

internal fun buildShelves(
  songs: List<MusicSong>, stats: Map<String, SongPlayStat>, favorites: Set<String>, artists: List<MusicArtist>,
): List<MusicShelf> {
  if (songs.isEmpty()) return emptyList()
  val played = songs.filter { (stats[it.path]?.playCount ?: 0) > 0 }
  val replay = played.sortedByDescending { stats[it.path]?.playCount }.take(10)
  val recent = played.sortedByDescending { stats[it.path]?.lastPlayedTimestamp }.take(10)
  val newest = songs.sortedByDescending { it.dateAdded }.take(10)
  val picks = (replay + newest).distinctBy { it.id }.take(12)
  val liked = songs.filter { it.path in favorites }
  val byArtist = songs.groupBy { it.artist.trim().lowercase() }
  val profiles = artists.associateBy { it.name.trim().lowercase() }
  val featured = (picks.asSequence() + songs.asSequence()).map { it.artist.trim().lowercase() }
    .filter { it.isNotEmpty() && it != "<unknown>" }.distinct().mapNotNull { profiles[it] }.take(10).toList()
  val currentYear = LocalDate.now().year
  val mixes = buildList {
    if (liked.isNotEmpty()) add("Favorites" to liked)
    add("Recently added" to newest)
    val lossless = songs.filter(::isLosslessSong)
    if (lossless.isNotEmpty()) add("Lossless" to lossless)
    songs.filter { it.year in 1900..currentYear }.groupBy { it.year / 10 * 10 }
      .toSortedMap(reverseOrder()).forEach { (year, tracks) -> add("${year}s" to tracks) }
  }
  return buildList {
    add(MusicShelf("mix", picks))
    if (mixes.size > 1) add(MusicShelf("collections", emptyList(), mixes = mixes))
    if (replay.isNotEmpty()) add(MusicShelf("replay", replay))
    if (featured.isNotEmpty()) {
      val artistTracks = byArtist[featured.first().name.trim().lowercase()].orEmpty()
      val covers = featured.associate { it.name to byArtist.getValue(it.name.trim().lowercase()).first() }
      if (artistTracks.isNotEmpty()) add(MusicShelf("spotlight", artistTracks, featured, covers = covers))
    }
    if (recent.size > 1 && recent != replay) add(MusicShelf("recent", recent))
    if (liked.isNotEmpty()) add(MusicShelf("liked", liked.take(10)))
    add(MusicShelf("picks", newest))
  }
}

@Composable
internal fun rememberShelves(songs: List<MusicSong>, favorites: Set<String>, artists: List<MusicArtist>): List<MusicShelf> {
  val stats by SongPlayCountTracker.stats.collectAsState()
  val shelves by produceState(emptyList<MusicShelf>(), songs, favorites, artists, stats) {
    value = withContext(Dispatchers.Default) { buildShelves(songs, stats, favorites, artists) }
  }
  return shelves
}

@Composable
private fun ShelfHeading(title: String, subtitle: String? = null, play: (() -> Unit)? = null) {
  Row(Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically) {
    Column(Modifier.weight(1f)) {
      Text(title, style = MaterialTheme.typography.titleLarge, fontWeight = FontWeight.Bold)
      if (subtitle != null) Text(subtitle, style = MaterialTheme.typography.bodySmall, color = MaterialTheme.colorScheme.onSurfaceVariant)
    }
    if (play != null) FilledTonalIconButton(onClick = play) {
      Icon(imageVector = Icons.RoundedFilled.QueueMusic, contentDescription = stringResource(R.string.ui_play) + " " + title)
    }
  }
}

@Composable
private fun TrackCover(song: MusicSong, modifier: Modifier) {
  LocalAlbumArtImage(uri = song.albumArtUri, audioSong = song, contentDescription = null,
    modifier = modifier.background(MaterialTheme.colorScheme.surfaceVariant))
}

@Composable
internal fun DiscoveryShelf(
  shelf: MusicShelf, onSong: (MusicSong) -> Unit, onQueue: (List<MusicSong>, Boolean) -> Unit,
  onArtist: (MusicArtist) -> Unit, onShuffle: () -> Unit,
) {
  val tracks = shelf.tracks
  val colors = MaterialTheme.colorScheme
  Column(Modifier.fillMaxWidth().padding(vertical = 3.dp).clip(RoundedCornerShape(22.dp))
    .background(colors.surfaceContainerLow.copy(alpha = 0.74f)).padding(bottom = 12.dp)) {
    when (shelf.key) {
      "mix", "spotlight" -> {
        val artist = shelf.artists.firstOrNull()
        if (artist == null) {
          val hour = LocalTime.now().hour
          val greeting = when (hour) { in 5..11 -> "Good morning"; in 12..16 -> "Good afternoon"; else -> "Good evening" }
          val date = LocalDate.now().format(DateTimeFormatter.ofPattern("EEEE, MMMM d")).uppercase(Locale.getDefault())
          Column(Modifier.padding(14.dp)) {
            Text(greeting, style = MaterialTheme.typography.headlineMedium, fontWeight = FontWeight.ExtraBold)
            Text(date, style = MaterialTheme.typography.labelSmall, letterSpacing = 1.6.sp, color = colors.onSurfaceVariant)
          }
        }
        Box(Modifier.fillMaxWidth().clip(RoundedCornerShape(24.dp)).background(Color.Black)) {
          TrackCover(tracks.first(), Modifier.matchParentSize())
          Box(Modifier.matchParentSize().background(Brush.verticalGradient(listOf(Color.Black.copy(alpha = .42f), Color(0xF508090D)))))
          Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Text(if (artist == null) "✦  MADE FOR YOU" else "✦  ARTIST SPOTLIGHT",
              Modifier.clip(CircleShape).background(Color(0x55212535)).padding(horizontal = 12.dp, vertical = 6.dp),
              color = Color(0xFFE0E7FF), style = MaterialTheme.typography.labelSmall, letterSpacing = 1.3.sp)
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
              if (artist != null) TrackCover(tracks.first(), Modifier.size(68.dp).clip(CircleShape))
              Text(artist?.name ?: "Library mix", color = Color.White, style = MaterialTheme.typography.headlineSmall,
                fontWeight = FontWeight.Bold, maxLines = 2, overflow = TextOverflow.Ellipsis)
            }
            if (artist == null) Text("A shuffled queue from your library", color = Color(0xFFE0E0E6), style = MaterialTheme.typography.bodyMedium)
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
              Button(onClick = { if (artist == null) onShuffle() else onQueue(tracks, true) },
                modifier = if (artist == null) Modifier else Modifier.weight(1f), contentPadding = PaddingValues(horizontal = 12.dp)) {
                Icon(imageVector = Icons.RoundedFilled.PlayArrow, contentDescription = null, modifier = Modifier.size(18.dp))
                Text(stringResource(R.string.ui_play))
              }
              if (artist != null) FilledTonalButton(onClick = { onArtist(artist) }, modifier = Modifier.weight(1f),
                contentPadding = PaddingValues(horizontal = 8.dp)) { Text("View artist") }
            }
          }
        }
        if (shelf.artists.size > 1) {
          ShelfHeading("Artists for you")
          LazyRow(contentPadding = PaddingValues(horizontal = 14.dp), horizontalArrangement = Arrangement.spacedBy(14.dp)) {
            items(shelf.artists, key = { it.name }) { profile ->
              Column(Modifier.width(92.dp).clip(RoundedCornerShape(16.dp)).clickable { onArtist(profile) },
                horizontalAlignment = Alignment.CenterHorizontally) {
                TrackCover(shelf.covers.getValue(profile.name), Modifier.size(88.dp).border(1.5.dp, colors.primary, CircleShape).clip(CircleShape))
                Text(profile.name, Modifier.padding(top = 8.dp), maxLines = 1, overflow = TextOverflow.Ellipsis, style = MaterialTheme.typography.labelLarge)
              }
            }
          }
        }
      }
      "collections" -> {
        ShelfHeading("Quick access")
        val palette = listOf(0xFF506396, 0xFF97426D, 0xFF087E70, 0xFF6746A2, 0xFF936B25)
        LazyRow(contentPadding = PaddingValues(horizontal = 14.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
          items(shelf.mixes.size) { i ->
            val (title, queue) = shelf.mixes[i]
            val tone = Color(palette[i % palette.size])
            Column(Modifier.width(if (i == 0) 166.dp else 124.dp).clip(RoundedCornerShape(18.dp))
              .background(Brush.linearGradient(listOf(tone, Color(0xFF121521))))
              .drawBehind {
                for (r in 1..3) drawCircle(Color.White.copy(alpha = .12f), size.height * r * .23f,
                  Offset(size.width * .85f, size.height * .14f), style = Stroke(1.dp.toPx()))
              }.clickable { onQueue(queue, false) }.padding(14.dp)) {
              Icon(imageVector = Icons.RoundedFilled.PlayArrow, contentDescription = stringResource(R.string.ui_play), tint = Color.White)
              Spacer(Modifier.height(26.dp))
              Text(title, color = Color.White, fontWeight = FontWeight.Bold, style = MaterialTheme.typography.titleSmall)
              Text(queue.size.toString() + " tracks", color = Color(0xFFCFD6E9), style = MaterialTheme.typography.labelSmall)
            }
          }
        }
      }
      "picks" -> {
        ShelfHeading("Quick picks", "Recently added", play = { onQueue(tracks, false) })
        LazyRow(contentPadding = PaddingValues(horizontal = 12.dp)) {
          items(tracks.chunked(3)) { group ->
            Column(Modifier.fillParentMaxWidth(.89f)) {
              group.forEach { song ->
                Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).clickable { onSong(song) }.padding(6.dp),
                  verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                  TrackCover(song, Modifier.size(58.dp).clip(RoundedCornerShape(9.dp)))
                  Column(Modifier.weight(1f)) { TrackLabel(song) }
                  Icon(imageVector = Icons.RoundedFilled.PlayArrow, contentDescription = null, tint = colors.primary)
                }
              }
            }
          }
        }
      }
      else -> {
        val title = when (shelf.key) { "liked" -> "Favorites to revisit"; "recent" -> "Jump back in"; else -> "Listen again" }
        ShelfHeading(title, play = { onQueue(tracks, false) })
        LazyRow(contentPadding = PaddingValues(horizontal = 14.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
          items(tracks, key = { it.id }) { song ->
            Column(Modifier.width(144.dp).clip(RoundedCornerShape(10.dp)).clickable { onSong(song) }) {
              TrackCover(song, Modifier.size(144.dp).clip(RoundedCornerShape(10.dp)))
              Spacer(Modifier.height(8.dp))
              TrackLabel(song)
            }
          }
        }
      }
    }
  }
}

@Composable
private fun TrackLabel(song: MusicSong) {
  Text(song.title, maxLines = 1, overflow = TextOverflow.Ellipsis, fontWeight = FontWeight.SemiBold, style = MaterialTheme.typography.bodyMedium)
  Text(song.artist, maxLines = 1, overflow = TextOverflow.Ellipsis, color = MaterialTheme.colorScheme.onSurfaceVariant, style = MaterialTheme.typography.bodySmall)
}
