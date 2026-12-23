---
tags: [codemap, generated]
generated: 2026-12-23
---
# src/core/engine/queries.ts（2337行）

> 自動生成（`npm run codemap`）。手で編集しない。行番号は生成時点のもの。ずれていたら再生成するか grep で確かめる。

ゲーム状態を読むだけの関数群（状態を変更しない）。UI・AI・エンジンで共用する。

## トップレベル

- L35 **export** fn `sealForQueries`
- L39 fn `cached`
- L50 fn `civStatics`
- L61 **export** fn `def`
- L121 fn `ownHas`
- L130 fn `turnGrants`
- L140 fn `baseDef`
- L167 fn `creatureIfMet`
- L179 fn `asTamaseed`
- L187 fn `withGodLinks`
- L208 **export** fn `godLinkKinds`
- L215 **export** fn `psychicBackDef`
- L226 fn `asSoul`
- L234 fn `withSouls`
- L254 fn `withSurvivors`
- L270 **export** fn `forbiddenDef`
- L294 **export** fn `isIgnored`
- L304 **export** fn `battleCards`
- L310 **export** fn `battleAndFields`
- L315 **export** fn `castleShields`
- L322 **export** fn `isFortified`
- L326 **export** fn `isCastleDef`
- L331 **export** fn `canSummonFromZone`
- L341 **export** fn `canChargeCard`
- L349 **export** fn `graveManaLocked`
- L355 **export** fn `zoneSummonSource`
- L375 fn `shieldCopyDef`
- L383 fn `hyperDef`
- L400 **export** fn `hyperizeCandidates`
- L418 **export** fn `manaHasAllCivs`
- L431 fn `payCivs`
- L442 fn `hasRace`
- L446 **export** fn `matchFilter`
- L456 **export** fn `matchTwinSpellSide`
- L465 fn `matchFilterImpl`
- L663 **export** fn `canTapAbility`
- L673 **export** fn `tapAbilitySources`
- L681 **export** fn `gearsOn`
- L686 **export** fn `matchFace`
- L712 **export** interface `ActiveStatic`
- L719 **export** fn `activeStatics`
- L723 fn `activeStaticsImpl`
- L746 **export** fn `abilitiesIgnored`
- L756 fn `faceUpShieldsIgnored`
- L760 fn `turnIgnored`
- L774 fn `permanentIgnores`
- L785 **export** fn `spellEffectsIgnored`
- L792 fn `namedIgnored`
- L801 **export** fn `cardLabel`
- L818 **export** fn `shieldTriggerIgnored`
- L835 **export** fn `shieldTriggerLocked`
- L843 fn `ownerMatches`
- L847 fn `appliesToCreature`
- L857 fn `mergeKeywords`
- L877 **export** fn `keywords`
- L881 fn `keywordsImpl`
- L909 **export** fn `withoutAttackLocks`
- L915 **export** fn `ignoresAttackLocks`
- L919 **export** fn `power`
- L925 fn `staticPower`
- L935 fn `powerImpl`
- L967 **export** fn `foeCutCandidates`
- L971 **export** fn `breakerCount`
- L992 fn `justDiving`
- L999 **export** fn `isUntargetable`
- L1015 **export** fn `cannotBeAttacked`
- L1021 **export** fn `oncePerTurnCostMods`
- L1042 **export** fn `effectiveCost`
- L1050 fn `effectiveCostImpl`
- L1150 fn `civFloor`
- L1155 **export** fn `evolveCount`
- L1160 fn `bestEvolveTotal`
- L1167 **export** fn `tapDiscount`
- L1173 **export** fn `usesHyperEnergy`
- L1185 **export** fn `sasageruCandidates`
- L1197 **export** fn `minimalSacrifice`
- L1212 **export** fn `playLimitReached`
- L1227 **export** fn `isAura`
- L1232 **export** fn `gearEvolutionBases`
- L1236 **export** fn `isCrossGear`
- L1241 **export** fn `isGrCard`
- L1246 **export** fn `canCross`
- L1256 **export** fn `openDeckTop`
- L1261 **export** fn `cannotLeaveNow`
- L1272 **export** fn `cuteness`
- L1278 **export** fn `cannotLose`
- L1288 **export** fn `handProtected`
- L1293 **export** fn `forcedAttackers`
- L1299 **export** const `sharesGraveSpellCiv`
- L1307 **export** fn `entryBlocked`
- L1327 **export** fn `useBlocked`
- L1347 **export** fn `freeCross`
- L1352 **export** fn `crossCost`
- L1365 **export** fn `crossPayment`
- L1375 **export** fn `playRestriction`
- L1425 **export** fn `isSummoningSick`
- L1434 **export** fn `canAttackWith`
- L1438 fn `canAttackWithImpl`
- L1461 **export** fn `attackTargets`
- L1470 fn `attackTargetsImpl`
- L1533 **export** fn `blockersFor`
- L1566 fn `wantsPermanent`
- L1570 **export** fn `targetCandidates`
- L1602 **export** fn `faceUpShieldCards`
- L1606 **export** fn `countQuantity`
- L1648 **export** fn `evalCondition`
- L1926 fn `simpleSpec`
- L1931 **export** fn `multiEvolveSpec`
- L1936 **export** fn `evolveSourceCandidates`
- L1954 fn `slotsMatch`
- L1960 **export** fn `validEvolveSources`
- L1972 **export** fn `defaultEvolveSources`
- L2000 **export** fn `evolutionBases`
- L2022 fn `matchesEvolvesFrom`
- L2031 **export** fn `canBeEvolutionSource`
- L2045 **export** fn `choosePayment`
- L2053 **export** fn `untappedPaySources`
- L2061 **export** fn `manaNumber`
- L2067 **export** fn `payMana`
- L2123 fn `assignCivs`
- L2141 **export** fn `altCost`
- L2152 fn `altCostBase`
- L2179 **export** fn `altPayment`
- L2186 fn `spellUnpayable`
- L2190 **export** fn `altPlaysOf`
- L2207 **export** fn `altUsable`
- L2223 **export** fn `canPlayAlt`
- L2231 **export** fn `fushigiCandidates`
- L2235 **export** fn `canPlay`
- L2239 fn `canPlayImpl`
- L2260 **export** fn `untappedManaCount`
- L2265 **export** fn `resolvingSpells`
- L2272 **export** fn `handCards`
- L2279 **export** fn `zoneList`
- L2283 **export** fn `isIdle`
- L2287 **export** fn `instancesIn`
- L2292 **export** fn `swapOf`
- L2301 **export** fn `attackSwapCandidates`
- L2333 **export** fn `sClassCards`

## switch の case（`ラベル:行`）

### evalCondition
not:1650 · and:1652 · or:1654 · compare:1656 · enteredRaceThisTurn:1663 · attackedThisTurn:1665 · linkedWith:1667 · extraTurnNow:1673 · selfIsEvolution:1675 · summonedThisTurn:1681 · otherBrokeThisTurn:1683 · castThisTurn:1685 · turnTally:1687 · chosenDistinctNames:1705 · didNot:1709 · leftBattleThisTurn:1711 · shieldLeftThisTurn:1713 · gravePutThisTurn:1715 · enteredFreeThisTurn:1717 · nthAttackThisTurn:1719 · enteredNamedThisTurn:1721 · firstAttackThisTurn:1723 · crossed:1725 · entry:1729 · castByName:1738 · godLinked:1740 · shieldForce:1742 · selfPower:1746 · paidWithRace:1751 · hadUnderCost:1753 · godLinkCount:1755 · selfMatches:1757 · attackingPlayer:1759 · shieldAddedThisTurn:1761 · discardedThisTurn:1763 · destroyedThisTurn:1765 · attackingCreature:1768 · abareAttack:1770 · firstOwnDestroyed:1774 · selfAttacking:1776 · moreCivsThanFoe:1778 · civsInBattle:1782 · hostAlsoGear:1794 · otherEquipped:1798 · firstOfName:1800 · gearAttached:1802 · ownPowerLargest:1806 · underHas:1810 · chosenLostBattle:1812 · leftTapped:1814 · manaMoreThanFoe:1816 · soulKinds:1818 · chosenTotalCost:1820 · otherAwokeThisTurn:1822 · goingSecond:1824 · enteredLastOwnTurn:1826 · leftByFoeEffect:1828 · ownFirstTurn:1830 · sameNameCount:1832 · battleWinsThisTurn:1836 · brokeThisAttack:1838 · brokeShieldThisTurn:1840 · selfTapped:1842 · wonBattleThisTurn:1845 · selfEnteredThisTurn:1847 · attackedWithPower:1849 · subjectEnteredFree:1853 · enteredThisTurn:1858 · hasAura:1862 · olCrossed:1866 · underCount:1870 · opponentTurn:1872 · inExtraTurn:1874 · selfUnattackedThisTurn:1876 · firstAttackOnMe:1878 · shieldsBrokenThisTurn:1880 · playedFreeThisTurn:1882 · enteredByRevolution:1886 · usedThisTurn:1888 · chosenMatches:1890 · selfEnteredByAlt:1895 · selfHyper:1898 · selfHasWeapon:1900 · selfFirstTap:1902 · selfAttackCount:1903 · selfSealed:1908 · manaPutThisTurn:1910 · selfUntappedAtStart:1912 · firstTapThisTurn:1914

